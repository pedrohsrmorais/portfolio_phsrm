# Portfolio · Pedro Schwanck

Site pessoal em React + TypeScript + Vite, servido por Express (`server.js`) e publicado automaticamente a cada push no `master`.

## Onde editar

| O quê | Arquivo |
|---|---|
| Todos os textos (EN e PT), experiências, projetos e stack | `src/content.ts` |
| Contatos (e-mail, WhatsApp, LinkedIn, GitHub) | `src/content.ts`, objeto `contact` |
| Visual (cores, tipografia, layout) | `src/styles.css` |
| Espectro animado do topo (picos e rótulos) | `src/components/Spectrum.tsx`, array `PEAKS` |
| Moléculas dos projetos (átomos, ligações e posições) | `src/molecules.ts` |
| Currículos em PDF para download | `public/cv/` |

O idioma padrão é inglês. A bandeira no menu troca na hora e a escolha fica salva. Links com `?lang=pt` abrem direto em português.

## Rodar localmente

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm start        # serve dist/ na porta 3008
```

## Deploy

Push no `master` dispara o GitHub Actions, que conecta na VPS e roda `/usr/local/bin/deploy-portfolio.sh`.
O script faz `git pull`, `npm ci`, `npm run build`, `pm2 reload` e confere se o site respondeu.
Por enquanto a pasta `dist/` também vai no Git, para o site funcionar mesmo com a versão antiga do script (que não gera o build).
Se editar o site sem ter atualizado o script, rode `npm run build` antes de commitar.

## Currículos em PDF

Os PDFs em `public/cv/` foram gerados a partir do próprio site (layout de impressão em `src/components/PrintResume.tsx`).
Se mudar o conteúdo, abra o site no Chrome, use Imprimir → Salvar como PDF (uma vez em cada idioma, com `?lang=pt` para português) e substitua os arquivos.
