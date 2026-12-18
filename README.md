# amei
Autenticador do sebrae
https://sebraeux.github.io/amei

Protótipo navegável do AMEI (versão 1): login, recuperação de senha, cadastro, atendimento e Conta Sebrae, numa navegação única. A entrada é o `index.html` (tela de login).

## Telas

| Fluxo | Arquivos |
| --- | --- |
| Login | `index.html` (= `Main.html`), `Senha.html`, `Erro.html` |
| Recuperação de senha | `Recuperacao.html`, `RecCanal.html`, `RecSemAcesso.html`, `RecEmail.html`, `RecLinkVencido.html`, `RecCodigo.html`, `RecFacial.html`, `RecNovaSenha.html`, `RecSucesso.html` |
| Cadastro | `Cadastro.html`, `CadJaExiste.html`, `CadDados.html`, `CadSenha.html`, `CadCodigo.html`, `CadEndereco.html`, `CadSucesso.html` |
| Atendimento | `Atendimento.html`, `AtdChamado.html`, `AtdChamadoDados.html`, `AtdProtocolo.html`, `AtdWhats.html`, `AtdWhatsVolta.html` |
| Conta Sebrae | `Conta.html`, `ContaSeguranca.html`, `ContaDados.html`, `ContaDependentes.html`, `ContaEmailOk.html`, `ContaAcessos.html` |

Para testar, os campos aceitam qualquer valor. O que a pessoa digita ou ativa fica guardado só na sessão do navegador.

## Como funciona

Os arquivos `.html` são gerados a partir do código-fonte do canvas (os `.dc.html` da pasta "AMEI/versao 1") pelo script `gerar-site-estatico.py`, que fica lá. Cada página leva o modelo da tela e a lógica dela; `js/dc.js` monta a tela com React 18 (em `js/vendor`, licença MIT). Não precisa de build nem de servidor especial: qualquer servidor estático serve.

Para ver localmente:

```bash
python3 -m http.server 8000
```

e abra http://localhost:8000.

Para atualizar depois de mudar as telas no canvas, rode de novo, na pasta "versao 1":

```bash
python3 gerar-site-estatico.py
```
