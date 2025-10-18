/**
 * Script para Criar Collections do Firestore do Zero
 *
 * COMO USAR:
 * 1. Abra o sistema CRM no navegador
 * 2. Faça login
 * 3. Abra o Console (F12)
 * 4. Cole este script completo
 * 5. Execute: criarCollectionsDoZero()
 */

// ============================================
// 1. CRIAR COLLECTIONS COM DADOS DE EXEMPLO
// ============================================

async function criarCollectionsDoZero() {
  console.log('🚀 Iniciando criação das collections...\n');

  const user = window.firestoreAuth?.currentUser;

  if (!user) {
    console.error('❌ ERRO: Você precisa estar logado no sistema!');
    console.log('\n👉 Faça login e execute novamente.');
    return;
  }

  console.log(`✅ Usuário logado: ${user.email || user.uid}\n`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    // Criar collections
    await criarCollectionClientes(user.uid);
    await criarCollectionCompras();
    await criarCollectionLembretesEnviados();

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n✅ SUCESSO! Collections criadas com dados de exemplo!\n');
    console.log('📊 Próximos passos:');
    console.log('   1. Acesse: https://console.firebase.google.com');
    console.log('   2. Projeto: whapi-crm');
    console.log('   3. Firestore Database');
    console.log('   4. Veja as collections criadas\n');
    console.log('🔧 Criar índices:');
    console.log('   Execute: criarIndices()');
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ ERRO ao criar collections:', error);
    console.log('\n🔍 Detalhes do erro:', error.message);
  }
}

// ============================================
// 2. CRIAR COLLECTION: clientes
// ============================================

async function criarCollectionClientes(userId) {
  console.log('📁 Criando collection: clientes');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const clientesExemplo = [
    {
      user_id: userId,
      nome: 'João Silva',
      numero: '71999999999',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    },
    {
      user_id: userId,
      nome: 'Maria Santos',
      numero: '11987654321',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    },
    {
      user_id: userId,
      nome: 'Pedro Oliveira',
      numero: '21976543210',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    }
  ];

  const clientesIds = [];

  for (const cliente of clientesExemplo) {
    const docRef = await addDoc(
      collection(window.firestoreDB, 'clientes'),
      cliente
    );
    clientesIds.push(docRef.id);
    console.log(`   ✅ Cliente criado: ${cliente.nome} (ID: ${docRef.id})`);
  }

  console.log(`\n   📊 Total: ${clientesIds.length} clientes criados\n`);

  // Salvar IDs para usar nas compras
  window._clientesIds = clientesIds;

  return clientesIds;
}

// ============================================
// 3. CRIAR COLLECTION: compras
// ============================================

async function criarCollectionCompras() {
  console.log('📁 Criando collection: compras');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const clientesIds = window._clientesIds || [];

  if (clientesIds.length === 0) {
    console.warn('⚠️  Nenhum cliente encontrado. Criando compras genéricas...');
  }

  // Calcular datas
  const hoje = new Date();
  const em3Dias = new Date();
  em3Dias.setDate(hoje.getDate() + 3);
  const em7Dias = new Date();
  em7Dias.setDate(hoje.getDate() + 7);
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  const formatarData = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const comprasExemplo = [
    {
      cliente_id: clientesIds[0] || 'cliente_teste_1',
      nome_cliente: 'João Silva',
      telefone: '71999999999',
      descricao: 'Mensalidade Plano Premium',
      forma_pagamento: 'cartao',
      parcelas: 3,
      vencimento: formatarData(em3Dias), // Vence em 3 dias (vai receber lembrete)
      primeiro_pagamento: formatarData(em3Dias),
      valor_centavos: 19990,
      status: 'aberto',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    },
    {
      cliente_id: clientesIds[1] || 'cliente_teste_2',
      nome_cliente: 'Maria Santos',
      telefone: '11987654321',
      descricao: 'Consultoria Empresarial',
      forma_pagamento: 'boleto',
      parcelas: null,
      vencimento: formatarData(hoje), // Vence HOJE (vai receber lembrete urgente)
      primeiro_pagamento: formatarData(hoje),
      valor_centavos: 50000,
      status: 'aberto',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    },
    {
      cliente_id: clientesIds[2] || 'cliente_teste_3',
      nome_cliente: 'Pedro Oliveira',
      telefone: '21976543210',
      descricao: 'Licença de Software Anual',
      forma_pagamento: 'pix',
      parcelas: null,
      vencimento: formatarData(ontem), // Venceu ontem (vai receber cobrança)
      primeiro_pagamento: formatarData(ontem),
      valor_centavos: 120000,
      status: 'aberto',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    },
    {
      cliente_id: clientesIds[0] || 'cliente_teste_1',
      nome_cliente: 'João Silva',
      telefone: '71999999999',
      descricao: 'Serviço de Manutenção',
      forma_pagamento: 'dinheiro_parcelado',
      parcelas: 6,
      vencimento: formatarData(em7Dias), // Vence em 7 dias (não vai receber lembrete ainda)
      primeiro_pagamento: formatarData(em7Dias),
      valor_centavos: 30000,
      status: 'aberto',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    },
    {
      cliente_id: clientesIds[1] || 'cliente_teste_2',
      nome_cliente: 'Maria Santos',
      telefone: '11987654321',
      descricao: 'Pacote de Design',
      forma_pagamento: 'cartao',
      parcelas: 1,
      vencimento: formatarData(new Date('2024-12-15')), // Já pago (exemplo)
      primeiro_pagamento: formatarData(new Date('2024-12-15')),
      valor_centavos: 85000,
      status: 'pago',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    }
  ];

  const comprasIds = [];

  for (const compra of comprasExemplo) {
    const docRef = await addDoc(
      collection(window.firestoreDB, 'compras'),
      compra
    );
    comprasIds.push(docRef.id);

    const diasVenc = Math.ceil((new Date(compra.vencimento) - hoje) / (1000 * 60 * 60 * 24));
    const statusMsg = diasVenc < 0 ? `ATRASADA (${Math.abs(diasVenc)}d)` :
                      diasVenc === 0 ? 'VENCE HOJE' :
                      `${diasVenc} dias`;

    console.log(`   ✅ ${compra.descricao}`);
    console.log(`      Cliente: ${compra.nome_cliente}`);
    console.log(`      Vencimento: ${compra.vencimento} (${statusMsg})`);
    console.log(`      Valor: R$ ${(compra.valor_centavos / 100).toFixed(2)}`);
    console.log(`      ID: ${docRef.id}\n`);
  }

  console.log(`   📊 Total: ${comprasIds.length} compras criadas\n`);

  window._comprasIds = comprasIds;

  return comprasIds;
}

// ============================================
// 4. CRIAR COLLECTION: lembretes_enviados
// ============================================

async function criarCollectionLembretesEnviados() {
  console.log('📁 Criando collection: lembretes_enviados');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const comprasIds = window._comprasIds || [];
  const clientesIds = window._clientesIds || [];

  if (comprasIds.length === 0) {
    console.warn('⚠️  Nenhuma compra encontrada. Pulando criação de lembretes...\n');
    return;
  }

  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);

  const lembretesExemplo = [
    {
      compra_id: comprasIds[0] || 'compra_teste_1',
      cliente_id: clientesIds[0] || 'cliente_teste_1',
      telefone: '5571999999999',
      mensagem: '📅 Olá *João Silva*! 👋\n\nEste é um lembrete amigável sobre o vencimento da sua compra.\n\n📋 *Detalhes da compra:*\n• Descrição: Mensalidade Plano Premium\n• Forma de pagamento: Cartão de crédito\n• Parcelas: 3x\n• Valor: R$ 199,90\n• Vencimento: ' + new Date().toLocaleDateString('pt-BR') + '\n• Status: ⏰ Vence em 3 dias\n\nPor gentileza, realize o pagamento até a data acordada. 🙏',
      tipo_mensagem: 'lembrete_amigavel',
      dias_vencimento: 3,
      enviado_em: ontem.toISOString(),
      status: 'enviado',
      response_code: 'ok'
    }
  ];

  for (const lembrete of lembretesExemplo) {
    const docRef = await addDoc(
      collection(window.firestoreDB, 'lembretes_enviados'),
      lembrete
    );

    console.log(`   ✅ Lembrete registrado`);
    console.log(`      Tipo: ${lembrete.tipo_mensagem}`);
    console.log(`      Telefone: ${lembrete.telefone}`);
    console.log(`      ID: ${docRef.id}\n`);
  }

  console.log(`   📊 Total: ${lembretesExemplo.length} lembrete(s) criado(s)\n`);
}

// ============================================
// 5. CRIAR ÍNDICES (IMPORTANTE PARA N8N)
// ============================================

async function criarIndices() {
  console.log('\n📑 CRIANDO ÍNDICES DO FIRESTORE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  console.log('⚠️  Os índices devem ser criados MANUALMENTE no Firebase Console.\n');
  console.log('🔧 Siga estes passos:\n');

  console.log('1️⃣  Acesse: https://console.firebase.google.com');
  console.log('2️⃣  Projeto: whapi-crm');
  console.log('3️⃣  Firestore Database > Indexes > Create Index\n');

  console.log('📋 ÍNDICE 1: compras (para n8n buscar compras a vencer)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('   Collection ID: compras');
  console.log('   Fields:');
  console.log('   • status → Ascending');
  console.log('   • vencimento → Ascending');
  console.log('   Query scope: Collection\n');

  console.log('📋 ÍNDICE 2: lembretes_enviados (evitar duplicatas)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('   Collection ID: lembretes_enviados');
  console.log('   Fields:');
  console.log('   • compra_id → Ascending');
  console.log('   • tipo_mensagem → Ascending');
  console.log('   Query scope: Collection\n');

  console.log('✅ Após criar, clique em "Create" e aguarde (pode levar alguns minutos)\n');
}

// ============================================
// 6. VERIFICAR COLLECTIONS CRIADAS
// ============================================

async function verificarCollections() {
  console.log('\n🔍 VERIFICANDO COLLECTIONS');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const collections = [
    { nome: 'clientes', icone: '👥' },
    { nome: 'compras', icone: '💰' },
    { nome: 'lembretes_enviados', icone: '📨' }
  ];

  let totalDocs = 0;

  for (const col of collections) {
    try {
      const snapshot = await getDocs(collection(window.firestoreDB, col.nome));
      const count = snapshot.size;
      totalDocs += count;

      console.log(`${col.icone} ${col.nome.padEnd(20)} → ${count} documento(s)`);

      if (count > 0 && count <= 3) {
        snapshot.docs.forEach((doc, i) => {
          console.log(`   ${i + 1}. ID: ${doc.id}`);
        });
      }
    } catch (error) {
      console.log(`❌ ${col.nome.padEnd(20)} → ERRO: ${error.message}`);
    }
  }

  console.log(`\n📊 Total: ${totalDocs} documentos em todas as collections\n`);
}

// ============================================
// 7. LIMPAR TUDO (USE COM CUIDADO!)
// ============================================

async function limparTodasCollections() {
  const confirmacao = confirm(
    '⚠️  ATENÇÃO!\n\n' +
    'Esta ação irá DELETAR TODOS os documentos de:\n' +
    '• clientes\n' +
    '• compras\n' +
    '• lembretes_enviados\n\n' +
    'Esta ação NÃO PODE ser desfeita!\n\n' +
    'Deseja continuar?'
  );

  if (!confirmacao) {
    console.log('❌ Operação cancelada.');
    return;
  }

  console.log('\n🗑️  LIMPANDO COLLECTIONS');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const collections = ['clientes', 'compras', 'lembretes_enviados'];

  for (const colName of collections) {
    const snapshot = await getDocs(collection(window.firestoreDB, colName));

    console.log(`🗑️  Deletando ${snapshot.size} documentos de: ${colName}`);

    for (const docSnap of snapshot.docs) {
      await deleteDoc(doc(window.firestoreDB, colName, docSnap.id));
    }

    console.log(`   ✅ ${colName} limpo\n`);
  }

  console.log('✅ Todas as collections foram limpas!\n');
}

// ============================================
// 8. POPULAR COM MAIS DADOS DE TESTE
// ============================================

async function popularComMaisDados(numClientes = 5, numComprasPorCliente = 3) {
  console.log(`\n📦 POPULANDO COM MAIS DADOS`);
  console.log(`   ${numClientes} clientes x ${numComprasPorCliente} compras cada\n`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const user = window.firestoreAuth?.currentUser;
  if (!user) {
    console.error('❌ Você precisa estar logado!');
    return;
  }

  const nomes = ['Ana Costa', 'Carlos Mendes', 'Beatriz Lima', 'Daniel Souza', 'Eduardo Rocha',
                 'Fernanda Alves', 'Gabriel Santos', 'Helena Dias', 'Igor Martins', 'Julia Ribeiro'];
  const ddds = ['11', '21', '31', '41', '51', '61', '71', '81', '85', '91'];
  const descricoes = ['Mensalidade', 'Consultoria', 'Licença Software', 'Manutenção', 'Treinamento',
                      'Suporte Premium', 'Hospedagem Web', 'Design Gráfico'];
  const formasPagamento = ['cartao', 'boleto', 'pix', 'dinheiro_parcelado'];

  let clientesCriados = 0;
  let comprasCriadas = 0;

  for (let i = 0; i < numClientes; i++) {
    const nome = nomes[i % nomes.length] + ' ' + (i + 1);
    const ddd = ddds[i % ddds.length];
    const numero = ddd + '9' + String(Math.floor(Math.random() * 90000000) + 10000000);

    // Criar cliente
    const clienteRef = await addDoc(collection(window.firestoreDB, 'clientes'), {
      user_id: user.uid,
      nome: nome,
      numero: numero,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    });

    clientesCriados++;
    console.log(`👤 Cliente: ${nome} (${numero})`);

    // Criar compras para este cliente
    for (let j = 0; j < numComprasPorCliente; j++) {
      const diasVenc = Math.floor(Math.random() * 30) - 10; // -10 a +20 dias
      const vencimento = new Date();
      vencimento.setDate(vencimento.getDate() + diasVenc);

      const y = vencimento.getFullYear();
      const m = String(vencimento.getMonth() + 1).padStart(2, '0');
      const d = String(vencimento.getDate()).padStart(2, '0');
      const vencISO = `${y}-${m}-${d}`;

      const fp = formasPagamento[Math.floor(Math.random() * formasPagamento.length)];
      const valor = Math.floor(Math.random() * 50000) + 5000; // R$ 50 a R$ 500

      await addDoc(collection(window.firestoreDB, 'compras'), {
        cliente_id: clienteRef.id,
        nome_cliente: nome,
        telefone: numero,
        descricao: descricoes[j % descricoes.length] + ' #' + (j + 1),
        forma_pagamento: fp,
        parcelas: fp === 'cartao' || fp === 'dinheiro_parcelado' ? Math.floor(Math.random() * 6) + 1 : null,
        vencimento: vencISO,
        primeiro_pagamento: vencISO,
        valor_centavos: valor,
        status: diasVenc < 0 ? 'atrasado' : 'aberto',
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });

      comprasCriadas++;
    }

    console.log(`   💰 ${numComprasPorCliente} compras criadas\n`);
  }

  console.log(`✅ Criados: ${clientesCriados} clientes e ${comprasCriadas} compras!\n`);
}

// ============================================
// 9. EXPORTAR DADOS PARA BACKUP
// ============================================

async function exportarDados() {
  console.log('\n💾 EXPORTANDO DADOS');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const collections = ['clientes', 'compras', 'lembretes_enviados'];
  const backup = {};

  for (const col of collections) {
    const snapshot = await getDocs(collection(window.firestoreDB, col));
    backup[col] = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    console.log(`✅ ${col}: ${backup[col].length} documentos`);
  }

  // Download JSON
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `firestore-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();

  console.log('\n✅ Backup baixado!\n');
}

// ============================================
// MENU DE AJUDA
// ============================================

function ajuda() {
  console.clear();
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║   🔥 FIRESTORE - CRIAÇÃO DE COLLECTIONS       ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  console.log('📚 FUNÇÕES DISPONÍVEIS:\n');

  console.log('1️⃣  CRIAR COLLECTIONS DO ZERO:');
  console.log('   criarCollectionsDoZero()');
  console.log('   → Cria: clientes, compras, lembretes_enviados\n');

  console.log('2️⃣  VERIFICAR O QUE FOI CRIADO:');
  console.log('   verificarCollections()');
  console.log('   → Lista todas as collections e documentos\n');

  console.log('3️⃣  CRIAR ÍNDICES (IMPORTANTE!):');
  console.log('   criarIndices()');
  console.log('   → Mostra instruções para criar índices\n');

  console.log('4️⃣  POPULAR COM MAIS DADOS:');
  console.log('   popularComMaisDados(5, 3)');
  console.log('   → 5 clientes, 3 compras cada\n');

  console.log('5️⃣  EXPORTAR BACKUP:');
  console.log('   exportarDados()');
  console.log('   → Baixa JSON com todos os dados\n');

  console.log('6️⃣  LIMPAR TUDO (CUIDADO!):');
  console.log('   limparTodasCollections()');
  console.log('   → Deleta TODOS os documentos\n');

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('🚀 QUICK START:\n');
  console.log('   1. criarCollectionsDoZero()');
  console.log('   2. criarIndices()  (seguir instruções)');
  console.log('   3. verificarCollections()');
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

// Mostrar ajuda automaticamente
ajuda();

// Exportar funções para o window
window.firestoreSetup = {
  criar: criarCollectionsDoZero,
  verificar: verificarCollections,
  indices: criarIndices,
  popular: popularComMaisDados,
  exportar: exportarDados,
  limpar: limparTodasCollections,
  ajuda: ajuda
};

console.log('✅ Script carregado! Digite "ajuda()" para ver comandos.\n');
