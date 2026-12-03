# Gravação do painel para a Sprint Review (slide 7)

Scripts para gravar em 1080p o painel em **modo dados reais do dispositivo** (`VITE_DATA_SOURCE=mqtt`) enquanto a placa real é filmada com o celular. Eles leem as credenciais do broker de `src/frontend/.env.local` (`VITE_MQTT_*`); nenhuma credencial fica nestes arquivos.

| Arquivo | O que faz |
|---|---|
| `GRAVAR.bat` | Lançador. Sobe o painel na porta 5178 com `VITE_ALARME_AUTOMATICO=0` (se não estiver de pé), mostra uma contagem grande de 10 até `GRAVANDO` com bip e roda `cena.cjs`. |
| `cena.cjs` | Playwright com Chrome: PCM abre o ciclo (`ciclo_iniciar`), mapa, Avisos e ficha, Fiscal lança a NF de remessa (`remessa`), aviso `PUXE O JUMPER AGORA` (espera o lacre violado), aviso `FECHE O JUMPER` (espera voltar a íntegro) e fecha. |
| `ler.cjs` | Lê o status da placa no broker (só leitura): online, `gnss_fix`, `lacre`. |
| `encerrar.cjs` | Envia `nf_retorno` e `ciclo_encerrar` à placa, com o lacre íntegro, para começar de um ciclo limpo. |

## Uso

No cmd do Windows, na pasta do repositório:

```powershell
scripts\gravacao-review\GRAVAR.bat
```

Teste sem gravar e sem enviar nada à placa (confere o painel, o `ffmpeg` do Playwright e o `ffmpeg` do PATH):

```powershell
scripts\gravacao-review\GRAVAR.bat --dry-run
```

O vídeo sai em `C:\Users\<usuario>\Videos\GuaraTracking-gravacao\` (`cena-AAAA-MM-DDTHH-MM-SS.mp4` e `.webm`).

## Antes de gravar

- Uma vez: `npx playwright install ffmpeg` (grava o vídeo) e ter o `ffmpeg` no PATH (converte para MP4).
- A placa precisa estar online, com fix do GNSS, lacre íntegro e sem ciclo ativo (se estiver ativo, rode `node scripts/gravacao-review/encerrar.cjs`). Confira com `node scripts/gravacao-review/ler.cjs`.
- Feche as outras janelas do painel conectadas ao dispositivo: quem grava é o painel motor e o `alarme` não deve duplicar.
- Só `ciclo_iniciar` e `remessa` (NF nova) vão à placa durante a gravação. Com `VITE_ALARME_AUTOMATICO=0` o painel só registra o alarme de cerca e não envia `alarme` ao buzzer.
