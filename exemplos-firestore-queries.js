/**
 * Exemplos de Queries Firestore
 * Para usar no Console do Navegador (F12) no sistema CRM
 */

// ============================================
// 1. LISTAR COMPRAS
// ============================================

// Listar todas as compras de um cliente
async function listarComprasCliente(clienteId) {
  const compras = await window.firestoreCompras.listar(clienteId);
  console.table(compras);
  return compras;
}

// Listar compras que vencem nos próximos 7 dias
async function listarVencimentosProximos() {
  const compras = await window.firestoreCompras.listarVencimentos(7);
  console.table(compras);
  return compras;
}

// Listar compras atrasadas
async function listarComprasAtrasadas() {
  const hoje = new Date().toISOString().split('T')[0];
  const q = query(
    collection(window.firestoreDB, 'compras'),
    where('status', '==', 'aberto'),
    where('vencimento', '<', hoje)
  );
  const snapshot = await getDocs(q);
  const compras = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  console.table(compras);
  return compras;
}

// Listar compras pagas
async function listarComprasPagas() {
  const q = query(
    collection(window.firestoreDB, 'compras'),
    where('status', '==', 'pago')
  );
  const snapshot = await getDocs(q);
  const compras = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  console.table(compras);
  return compras;
}

// ============================================
// 2. ESTATÍSTICAS
// ============================================

// Total de compras abertas
async function totalComprasAbertas() {
  const q = query(
    collection(window.firestoreDB, 'compras'),
    where('status', '!=', 'pago')
  );
  const snapshot = await getDocs(q);
  const total = snapshot.size;
  const valor = snapshot.docs.reduce((sum, doc) => {
    return sum + (doc.data().valor_centavos || 0);
  }, 0);

  console.log(`📊 Total de compras abertas: ${total}`);
  console.log(`💰 Valor total: R$ ${(valor / 100).toFixed(2)}`);

  return { total, valor: valor / 100 };
}

// Compras por status
async function comprasPorStatus() {
  const snapshot = await getDocs(collection(window.firestoreDB, 'compras'));

  const stats = {
    aberto: 0,
    pago: 0,
    atrasado: 0
  };

  snapshot.docs.forEach(doc => {
    const status = doc.data().status || 'aberto';
    stats[status] = (stats[status] || 0) + 1;
  });

  console.log('📊 Compras por Status:');
  console.table(stats);

  return stats;
}

// Compras por forma de pagamento
async function comprasPorFormaPagamento() {
  const snapshot = await getDocs(collection(window.firestoreDB, 'compras'));

  const stats = {};

  snapshot.docs.forEach(doc => {
    const fp = doc.data().forma_pagamento || 'não informado';
    stats[fp] = (stats[fp] || 0) + 1;
  });

  console.log('💳 Compras por Forma de Pagamento:');
  console.table(stats);

  return stats;
}

// ============================================
// 3. LEMBRETES ENVIADOS
// ============================================

// Listar lembretes enviados hoje
async function lembretesEnviadosHoje() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const q = query(
    collection(window.firestoreDB, 'lembretes_enviados'),
    where('enviado_em', '>=', hoje.toISOString())
  );

  const snapshot = await getDocs(q);
  const lembretes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  console.log(`📬 Lembretes enviados hoje: ${lembretes.length}`);
  console.table(lembretes);

  return lembretes;
}

// Lembretes por tipo
async function lembretesPorTipo() {
  const snapshot = await getDocs(collection(window.firestoreDB, 'lembretes_enviados'));

  const stats = {
    lembrete_amigavel: 0,
    lembrete_urgente: 0,
    cobranca: 0
  };

  snapshot.docs.forEach(doc => {
    const tipo = doc.data().tipo_mensagem || 'outro';
    stats[tipo] = (stats[tipo] || 0) + 1;
  });

  console.log('📨 Lembretes por Tipo:');
  console.table(stats);

  return stats;
}

// Verificar se já enviou lembrete para uma compra
async function jaEnviouLembrete(compraId, tipoMensagem) {
  const q = query(
    collection(window.firestoreDB, 'lembretes_enviados'),
    where('compra_id', '==', compraId),
    where('tipo_mensagem', '==', tipoMensagem)
  );

  const snapshot = await getDocs(q);
  const enviou = !snapshot.empty;

  console.log(`${enviou ? '✅' : '❌'} Lembrete "${tipoMensagem}" para compra ${compraId}: ${enviou ? 'JÁ ENVIADO' : 'NÃO ENVIADO'}`);

  return enviou;
}

// ============================================
// 4. CLIENTES
// ============================================

// Listar todos os clientes do usuário logado
async function listarMeusClientes() {
  const userId = window.firestoreAuth.currentUser?.uid;
  if (!userId) {
    console.error('❌ Você precisa estar logado!');
    return [];
  }

  const clientes = await window.firestoreClientes.listar(userId);
  console.log(`👥 Total de clientes: ${clientes.length}`);
  console.table(clientes);

  return clientes;
}

// Cliente com mais compras
async function clienteComMaisCompras() {
  const snapshot = await getDocs(collection(window.firestoreDB, 'compras'));

  const stats = {};

  snapshot.docs.forEach(doc => {
    const clienteId = doc.data().cliente_id;
    const nomeCliente = doc.data().nome_cliente;

    if (!stats[clienteId]) {
      stats[clienteId] = { nome: nomeCliente, total: 0, valor: 0 };
    }

    stats[clienteId].total++;
    stats[clienteId].valor += (doc.data().valor_centavos || 0);
  });

  const ranking = Object.entries(stats)
    .map(([id, data]) => ({ id, ...data, valor: data.valor / 100 }))
    .sort((a, b) => b.total - a.total);

  console.log('🏆 Top 10 Clientes:');
  console.table(ranking.slice(0, 10));

  return ranking;
}

// ============================================
// 5. RELATÓRIOS
// ============================================

// Relatório completo
async function relatorioCompleto() {
  console.log('');
  console.log('=====================================');
  console.log('  📊 RELATÓRIO COMPLETO DO CRM');
  console.log('=====================================');
  console.log('');

  await totalComprasAbertas();
  console.log('');

  await comprasPorStatus();
  console.log('');

  await comprasPorFormaPagamento();
  console.log('');

  await lembretesEnviadosHoje();
  console.log('');

  await lembretesPorTipo();
  console.log('');

  await clienteComMaisCompras();

  console.log('');
  console.log('=====================================');
}

// Exportar compras para CSV
async function exportarComprasCSV() {
  const snapshot = await getDocs(collection(window.firestoreDB, 'compras'));

  let csv = 'ID,Cliente,Telefone,Descrição,Forma Pagamento,Parcelas,Valor,Vencimento,Status\n';

  snapshot.docs.forEach(doc => {
    const d = doc.data();
    const linha = [
      doc.id,
      d.nome_cliente || '',
      d.telefone || '',
      d.descricao || '',
      d.forma_pagamento || '',
      d.parcelas || '',
      (d.valor_centavos / 100).toFixed(2),
      d.vencimento || '',
      d.status || ''
    ].map(field => `"${field}"`).join(',');

    csv += linha + '\n';
  });

  // Download
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `compras-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();

  console.log('✅ CSV exportado!');
}

// ============================================
// 6. MANUTENÇÃO
// ============================================

// Atualizar status de compras atrasadas
async function atualizarStatusAtrasadas() {
  const hoje = new Date().toISOString().split('T')[0];

  const q = query(
    collection(window.firestoreDB, 'compras'),
    where('status', '==', 'aberto'),
    where('vencimento', '<', hoje)
  );

  const snapshot = await getDocs(q);

  console.log(`🔄 Atualizando ${snapshot.size} compras atrasadas...`);

  for (const docSnap of snapshot.docs) {
    await updateDoc(doc(window.firestoreDB, 'compras', docSnap.id), {
      status: 'atrasado',
      updated_at: serverTimestamp()
    });
  }

  console.log('✅ Status atualizado!');
}

// Limpar lembretes antigos (mais de 30 dias)
async function limparLembretesAntigos() {
  const dataLimite = new Date();
  dataLimite.setDate(dataLimite.getDate() - 30);

  const q = query(
    collection(window.firestoreDB, 'lembretes_enviados'),
    where('enviado_em', '<', dataLimite.toISOString())
  );

  const snapshot = await getDocs(q);

  console.log(`🗑️  Removendo ${snapshot.size} lembretes antigos...`);

  for (const docSnap of snapshot.docs) {
    await deleteDoc(doc(window.firestoreDB, 'lembretes_enviados', docSnap.id));
  }

  console.log('✅ Lembretes antigos removidos!');
}

// ============================================
// 7. BUSCAR COMPRA ESPECÍFICA
// ============================================

// Buscar compra por ID
async function buscarCompraPorId(compraId) {
  const docRef = doc(window.firestoreDB, 'compras', compraId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    console.log('✅ Compra encontrada:');
    console.log(docSnap.data());
    return docSnap.data();
  } else {
    console.log('❌ Compra não encontrada');
    return null;
  }
}

// Buscar compras por descrição (busca parcial)
async function buscarComprasPorDescricao(termo) {
  const snapshot = await getDocs(collection(window.firestoreDB, 'compras'));

  const resultados = snapshot.docs
    .filter(doc => {
      const descricao = (doc.data().descricao || '').toLowerCase();
      return descricao.includes(termo.toLowerCase());
    })
    .map(doc => ({ id: doc.id, ...doc.data() }));

  console.log(`🔍 Encontradas ${resultados.length} compras com "${termo}"`);
  console.table(resultados);

  return resultados;
}

// ============================================
// EXPORTAR FUNÇÕES PARA O CONSOLE
// ============================================

window.firebaseQueries = {
  // Listagens
  listarComprasCliente,
  listarVencimentosProximos,
  listarComprasAtrasadas,
  listarComprasPagas,

  // Estatísticas
  totalComprasAbertas,
  comprasPorStatus,
  comprasPorFormaPagamento,

  // Lembretes
  lembretesEnviadosHoje,
  lembretesPorTipo,
  jaEnviouLembrete,

  // Clientes
  listarMeusClientes,
  clienteComMaisCompras,

  // Relatórios
  relatorioCompleto,
  exportarComprasCSV,

  // Manutenção
  atualizarStatusAtrasadas,
  limparLembretesAntigos,

  // Busca
  buscarCompraPorId,
  buscarComprasPorDescricao
};

console.log('✅ Queries Firestore carregadas!');
console.log('');
console.log('📚 Exemplos de uso:');
console.log('');
console.log('  // Relatório completo');
console.log('  firebaseQueries.relatorioCompleto()');
console.log('');
console.log('  // Listar compras atrasadas');
console.log('  firebaseQueries.listarComprasAtrasadas()');
console.log('');
console.log('  // Exportar CSV');
console.log('  firebaseQueries.exportarComprasCSV()');
console.log('');
console.log('  // Ver lembretes de hoje');
console.log('  firebaseQueries.lembretesEnviadosHoje()');
console.log('');
console.log('  // Buscar compra');
console.log('  firebaseQueries.buscarComprasPorDescricao("mensalidade")');
console.log('');
