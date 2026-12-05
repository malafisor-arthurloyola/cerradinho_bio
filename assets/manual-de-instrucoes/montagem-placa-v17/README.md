# Montagem da placa v17: figuras do passo a passo

Capturas do modelo 3D da placa (`src/firmware/placa_do_grupo/visualizacao-3d.html`, botão **Montagem passo a passo**). Cada figura mostra o conector do passo e o pino 1. O painel lateral do modelo, com o número do passo e a tabela de pinos, foi cortado, porque a ordem dos passos no manual é outra e os pinos já estão no texto. O desenho dos módulos é simplificado: no GNSS, na bateria e na proteção, siga os nomes impressos nas peças reais.

| Figura | Passo | Uso sugerido no manual |
|---|---|---|
| `passo-01` | Conheça a placa | 2.1 e 2.2 (placa pronta, pino 1) |
| `passo-02` a `passo-05` | J9, J8, chave SW4 com ajuste em 5,0 V, J10 | 2.5 Alimentação e recarga |
| `passo-06` | J3, display LCD | 2.3 Ligação dos módulos |
| `passo-07` | J6, buzzer | 2.3 Ligação dos módulos |
| `passo-08` | J4, módulo GNSS e antena | 2.3 e 3 (instalação da antena) |
| `passo-09` | J7, fio do lacre | 2.4 Montagem do anel do lacre |
| `passo-10` | J5, J11 e C2 vazios | 2.3 Ligação dos módulos |
| `passo-11` | J1 e J2, encaixe do ESP32 | 2.3 Ligação dos módulos |
| `passo-12` | Conferência final | 2.6 Conferência antes de ligar |
| `ferramentas-montagem.svg` | Ferramentas e insumos | 2.1 Preparação e ferramentas (ilustração do grupo, fora do modelo 3D) |

Para gerar de novo, abra o modelo 3D com `?passo=N&print=1` no endereço (N de 1 a 12) e capture a janela em 1600 × 1000 e corte a imagem para 1170 × 1000, sem o painel lateral.
