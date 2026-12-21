# Giovanni & Matteo

Site estático. Publique a raiz da main pelo GitHub Pages. O painel fica em admin/.
Banco já configurado. banco.sql documenta a migração inicial e não deve ser reaplicado.
Para obter a chave do painel no SQL Editor do projeto, rode:

    select codigo from festa.acesso;

Não inclua o resultado no repositório. Para trocar a chave, rode UPDATE festa.acesso SET codigo = gen_random_uuid() RETURNING codigo;

Cada navegador lembra um grupo no armazenamento local. Alterar no mesmo navegador substitui o grupo. Outro aparelho ou dados apagados criam nova confirmação.
O link é público. Qualquer pessoa pode enviar nomes. O painel mostra os grupos, inclusive possíveis duplicatas.

## Testes
Execute python -m http.server 8091 na raiz e, com Playwright e Chromium instalados, rode python teste.py. As chamadas REST são simuladas.
