// Ponte com o Android (Capacitor). No navegador comum cai para o download normal.
import { Capacitor, SystemBars } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const nativo = Capacitor.isNativePlatform();

export function iniciarNativo() {
  if (!nativo) return;
  document.documentElement.classList.add('nativo');

  // GPX: grava o arquivo no cache do app e abre o menu de compartilhar do Android
  // (Salvar em Arquivos, Drive, ou abrir direto no Organic Maps, OsmAnd, komoot, Strava…)
  const salvarGPX = async (nome, texto) => {
    const { uri } = await Filesystem.writeFile({ path: nome, data: texto, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: nome, files: [uri], dialogTitle: 'Salvar ou abrir o GPX' });
  };
  window.dispatchEvent(new CustomEvent('rotas:nativo', { detail: { salvarGPX } }));

  // Botão voltar: quem decide é o app unificado (sheet, seção, parada, escopo);
  // só minimiza quando não há mais nada para fechar/voltar.
  App.addListener('backButton', () => {
    const app = window.__app;
    if (app && app.voltar()) return;
    App.minimizeApp();
  });
}

// Abre o menu de compartilhar do Android (Drive, WhatsApp, e-mail…) ou baixa no navegador.
// Devolve true se o arquivo saiu; false se a pessoa cancelou.
export async function salvarArquivo(nome, texto, mime = 'application/json') {
  if (nativo) {
    try {
      const r = await Filesystem.writeFile({ path: nome, data: texto, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: nome, dialogTitle: 'Salvar ou enviar', files: [r.uri] });
      return true;
    } catch (e) {
      if (/cancel/i.test(String(e?.message || e))) return false;
      throw e;
    }
  }
  const url = URL.createObjectURL(new Blob([texto], { type: mime }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}

// Barras do sistema (status/navegação): ícones claros no Preto AMOLED,
// escuros no tema claro. No navegador comum não faz nada.
export function aplicarBarrasSistema(escuro) {
  if (!nativo) return;
  SystemBars.setStyle({ style: escuro ? 'DARK' : 'LIGHT' }).catch(() => { /* mantém o padrão do config */ });
}
