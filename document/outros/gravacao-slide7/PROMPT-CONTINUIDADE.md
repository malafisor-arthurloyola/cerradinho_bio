# Prompt de continuidade: vídeo do slide 7 (repórter de campo), GuaráTracking, Sprint 4

Cole o texto abaixo (a partir de "Contexto") numa conversa nova com um assistente de código (Claude Code) aberto na pasta do repositório `g01`. Ele serve para quem for continuar o trabalho do Arthur caso os tokens dele acabem.

---

## Contexto

Projeto GuaráTracking (Inteli, turma T24, grupo G01). Repositório GitLab `graduacao/2026-2b/t24/g01`. Trabalho do Arthur no issue #223 (automação por cerca virtual e carteira compartilhada entre personas), branch `feat/223-comando-alarme`, merge request !148 para a `develop` (revisor: Guilherme).

O objetivo atual é o **vídeo do slide 7 da Sprint Review (repórter de campo), de 1 min 30 s**: o dashboard (modo dados reais do dispositivo) mostrando, junto com a placa real (ESP32 + GNSS + lacre em anel + buzzer), o fluxo de uso de verdade.

## Estado atual (3 de dezembro de 2026)

- A gravação do painel **já foi feita**: `C:\Users\Inteli\Videos\GuaraTracking-gravacao\cena-2026-12-03T21-36-34.mp4` (92,7 s, 1080p). O Arthur gravou o lado da placa com o celular separadamente. **Falta editar** os dois juntos (tela do painel + celular filmando a placa) em um vídeo de 1 min 30 s.
- O MR !148 está aberto, com o resumo comentado. Os commits do #223 desta etapa estão todos na branch (últimos: `6370f20`, `44a0ac9`, `c602769`, `3c8d3cc`, `4bc1897`).
- **Alarme automático:** a flag `VITE_ALARME_AUTOMATICO` (padrão ligado; `0` só registra o alarme e não envia ao buzzer) está em `alarm.ts` e no `.env.example`. O painel de gravação roda com `0`.

## O que existe (conferir antes de mexer)

1. **Painel em dados reais** (`VITE_DATA_SOURCE=mqtt`, mostra só o dispositivo do `.env.local`): abrir ciclo na placa (`Novo envio`, comando `ciclo_iniciar`), lançar NF de remessa pelo Fiscal (comando `remessa`), mapa com a posição do dispositivo, página **Avisos** (central de notificações, com "Alta prioridade" para lacre violado) e ficha do ativo com histórico (lacre violado e "lacre íntegro de novo").
2. **Modo observador** (`VITE_GEOFENCE_OBSERVADOR=1`, do Guilherme): outro computador só acompanha; não roda cercas nem envia comando. Passos em `document/outros/teste-de-campo-inteli-usp.md`, seção 10.
3. **Scripts de gravação** em `scripts/gravacao-review/` (veja o README da pasta): `GRAVAR.bat` (lançador), `cena.cjs` (Playwright, 1080p), `ler.cjs` (lê o status da placa, só leitura) e `encerrar.cjs` (`nf_retorno` e `ciclo_encerrar`). Uso: `scriptsgravacao-reviewGRAVAR.bat` (`--dry-run` só testa o ambiente). Exige `npx playwright install ffmpeg` uma vez e o `ffmpeg` no PATH.
## Regras que o Arthur pediu (respeitar)

- **Nunca** expor senhas, tokens ou o conteúdo do `.env.local` (`VITE_MQTT_*`, `VITE_SUPABASE_*`) em conversa, commit ou comentário.
- **Não** gravar firmware na placa e **não** enviar `alarme` (buzzer) sem o Arthur pedir. Comandos de ciclo (`ciclo_iniciar`, `remessa`, `nf_retorno`, `ciclo_encerrar`) só com ordem explícita dele, porque mudam o estado guardado na placa.
- **Não** comentar nem criar MR no GitLab sem ok explícito do Arthur. Push só na branch `feat/223-comando-alarme`.
- Mensagens de commit no padrão `fix(#223): ...` ou `feat(#223): ...`, sem atribuição de IA.
- Quem grava (Playwright) é o painel **motor**: feche outras janelas do painel conectadas ao dispositivo, para o alarme não duplicar.

## O que falta

1. **Editar o vídeo do slide 7** (1 min 30 s, MP4 1080p H.264 com áudio, salvo como `videos/slide7-reporter-campo.mp4` ao lado do `sprint-review-4.html`): tela do painel alternando com o celular filmando a placa; legenda curta por cena; cortar esperas. Conferir o brilho do celular (HDR desligado) e se o lacre violado e o fechamento aparecem em sincronia com o painel.
2. **Teste da cerca elétrica** (gravação separada, depois): com o alarme automático **ligado**, o ativo ativo sem NF que sai do Inteli a pé dispara o aviso e o `alarme` no buzzer. Usar a USP (Rua do Matão, ~500 m) como oficina de teste. Isso só roda com o Arthur ao ar livre e com fix do GNSS.
3. Conferir o estado da placa antes de qualquer nova rodada: `node ler.cjs` (online, `gnss_fix`, `lacre`, `ciclo_ativo`). Para gravar de novo com o ciclo aberto ao vivo, o ciclo precisa estar encerrado (`encerrar.cjs`).
4. Quando o vídeo estiver pronto: atualizar o card/MR se o Arthur pedir.

## Armadilhas já encontradas

- O terminal do Windows pode não mostrar janelas abertas por ferramentas de IA; por isso o Arthur roda o `GRAVAR.bat` sozinho.
- Computador com pouca memória livre derruba o Chrome da gravação; feche abas e programas antes.
- Matar a gravação durante a conversão deixa o `.mp4` quebrado; o `.webm` fica íntegro e dá para reconverter com `ffmpeg -i x.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart x.mp4`.
- O GNSS perde o fix em lugar fechado e depois de reiniciar a placa (alguns minutos ao ar livre). Sem fix o painel mostra "Posição antiga".
- O status da placa mantém a NF depois de encerrar o ciclo, até um ciclo novo abrir.
