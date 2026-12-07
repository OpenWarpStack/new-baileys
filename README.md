<div align="center">
  <img src="./Media/logo.png" alt="new-baileys logo" width="460" />

  <h1>@openwarpstack/new-baileys</h1>

  <p>
    Fork independente da <a href="https://github.com/WhiskeySockets/Baileys">WhiskeySockets/Baileys</a>, mantido pela <strong>OpenWarpStack</strong>, com foco em compatibilidade para botões, mensagens interativas (Native Flow), helpers LID/JID e busca dinâmica de versões.
  </p>

  <p>
    <img src="https://img.shields.io/badge/version-1.0.0-00d2ff?style=flat-square" alt="Versão 1.0.0" />
    <img src="https://img.shields.io/badge/node-%3E%3D20.0.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js 20+" />
    <img src="https://img.shields.io/badge/module-ESM-f7df1e?style=flat-square&logo=javascript&logoColor=black" alt="ES Modules" />
    <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="Licença MIT" />
  </p>
</div>

> **Aviso:** Este pacote não é o projeto oficial da WhiskeySockets. Ele é um fork independente mantido pela OpenWarpStack para preservar e expandir recursos usados em automações e bots no WhatsApp.

---

## Informações desta versão

- **Pacote:** `@openwarpstack/new-baileys`
- **Versão atual:** `1.0.0` (versionamento semântico independente)
- **Base upstream:** `WhiskeySockets/Baileys` (`v7.0.0-rc.9`)
- **Requisitos:** Node.js `>= 20.0.0` (ES Modules)
- **Repositório:** [github.com/OpenWarpStack/new-baileys](https://github.com/OpenWarpStack/new-baileys)

## O que esta versão traz

- **Versão dinâmica do WhatsApp Web:** busca automática da versão mais recente via WPPConnect em `fetchLatestWaWebVersion` / `fetchLatestBaileysVersion`;
- **Suporte assíncrono ao Microsoft Edge:** utilitário `Browsers` integrado à API oficial da Microsoft (`edgeupdates.microsoft.com`) para obter versões atualizadas do Edge (Estável, Beta, Dev e Canary);
- **Botões e mensagens interativas:** compatibilidade extra para `buttons`, `templateButtons`, `sections`, `buttonText` e `interactiveButtons`;
- **Native Flow:** suporte a `nativeFlowMessage` com `quick_reply`, `cta_copy` e `cta_url` (com texto, imagem, vídeo ou GIF);
- **Helpers públicos de LID/JID no socket:**
  - `sock.getLIDForPN(pn)`
  - `sock.getLIDsForPNs(pns)`
  - `sock.getPNForLID(lid)`
- **`onWhatsApp()` aprimorado:** consulta PN/JID e LID no mesmo fluxo, retornando `{ jid, lid, exists }`;
- **`relayMessage` ajustado:** injeção automática do nó `biz` necessário para mensagens interativas, botões e listas.

---

## Instalação

### Pelo GitHub

```bash
npm i github:OpenWarpStack/new-baileys
```

Ou usando a URL completa:

```bash
npm i [https://github.com/OpenWarpStack/new-baileys.git](https://github.com/OpenWarpStack/new-baileys.git)
```

### Pelo NPM

```bash
npm i @openwarpstack/new-baileys
```

---

## Importação

```js
import makeWASocket from '@openwarpstack/new-baileys'
```

Ou com imports nomeados:

```js
import makeWASocket, {
  useMultiFileAuthState,
  makeCacheableSignalKeyStore,
  fetchLatestWaWebVersion,
  generateWAMessageFromContent,
  prepareWAMessageMedia,
  DisconnectReason,
  Browsers,
  proto
} from '@openwarpstack/new-baileys'
```

---

## Exemplos de uso

### Conexão básica (com `fetchLatestWaWebVersion` e `Browsers`)

```js
import makeWASocket, {
  useMultiFileAuthState,
  makeCacheableSignalKeyStore,
  fetchLatestWaWebVersion,
  Browsers
} from '@openwarpstack/new-baileys'
import pino from 'pino'

const logger = pino({ level: 'silent' })
const { state, saveCreds } = await useMultiFileAuthState('./auth')
const { version } = await fetchLatestWaWebVersion()
const browser = await Browsers.windows('Edge')

const sock = makeWASocket({
  version,
  browser,
  logger,
  auth: {
    creds: state.creds,
    keys: makeCacheableSignalKeyStore(state.keys, logger)
  }
})

sock.ev.on('creds.update', saveCreds)
```

### Utilitário `Browsers` (versões dinâmicas do Microsoft Edge)

Todos os métodos de `Browsers` são assíncronos (`await`) e consultam a API oficial da Microsoft para preencher automaticamente a versão mais recente do **Microsoft Edge** correspondente ao sistema operacional e canal escolhido (o padrão é `'Edge'`):

```js
import { Browsers } from '@openwarpstack/new-baileys'

// Versões estáveis por sistema operacional
const edgeWin = await Browsers.windows('Edge')      // ['Windows', 'Edge', '<versão_estável>']
const edgeLinux = await Browsers.ubuntu('Edge')     // ['Ubuntu', 'Edge', '<versão_linux>']
const edgeMac = await Browsers.macOS('Edge')        // ['Mac OS', 'Edge', '<versão_mac>']

// Canais de teste no Windows (Beta, Dev e Canary)
const edgeBeta = await Browsers.windows('Edge Beta')     // ['Windows', 'Edge Beta', '<versão_beta>']
const edgeDev = await Browsers.windows('Edge Dev')       // ['Windows', 'Edge Dev', '<versão_dev>']
const edgeCanary = await Browsers.windows('Edge Canary') // ['Windows', 'Edge Canary', '<versão_canary>']

// Outros utilitários
const autoOS = await Browsers.appropriate('Edge')   // Detecta automaticamente o SO atual
const baileys = await Browsers.baileys('Edge')      // ['Baileys', 'Edge', '<versão_windows>']

const sock = makeWASocket({
  browser: edgeWin
  // ...demais configurações
})
```

---

### Função completa de Botões Interativos (Native Flow)

Esta função auxiliar permite enviar botões interativos (`reply`, `copy` e `url`) acompanhados de **texto**, **imagem**, **vídeo** ou **GIF**, aceitando caminho local, `Buffer` ou URL:

```js
import fs from 'fs'
import {
  generateWAMessageFromContent,
  prepareWAMessageMedia,
  proto
} from '@openwarpstack/new-baileys'

// Aceita caminho local, Buffer ou URL
function getMediaInput(media) {
  if (!media) {
    throw new Error('Você precisa informar a mídia para image, video ou gif.')
  }
  if (Buffer.isBuffer(media)) {
    return media
  }
  if (typeof media === 'string' && media.startsWith('http')) {
    return { url: media }
  }
  if (typeof media === 'string') {
    return fs.readFileSync(media)
  }
  throw new Error('Formato de mídia inválido.')
}

export async function buttonInteractive(jid, sock, options = {}, quotedMsg = null) {
  const {
    type = 'text', // 'text' | 'image' | 'video' | 'gif'
    media = null,  // caminho local, Buffer ou URL
    title = '',
    text = '',
    footer = '',
    mentions = [],
    buttons = []
  } = options

  let mediaContent = {}

  if (type === 'image') {
    mediaContent = await prepareWAMessageMedia(
      { image: getMediaInput(media) },
      { upload: sock.waUploadToServer }
    )
  }

  if (type === 'video') {
    mediaContent = await prepareWAMessageMedia(
      { video: getMediaInput(media) },
      { upload: sock.waUploadToServer }
    )
  }

  if (type === 'gif') {
    mediaContent = await prepareWAMessageMedia(
      { video: getMediaInput(media), gifPlayback: true },
      { upload: sock.waUploadToServer }
    )
  }

  const nativeButtons = buttons.map((button) => {
    if (button.type === 'reply') {
      return {
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({
          display_text: button.text,
          id: button.id
        })
      }
    }

    if (button.type === 'copy') {
      return {
        name: 'cta_copy',
        buttonParamsJson: JSON.stringify({
          display_text: button.text,
          copy_code: button.copy
        })
      }
    }

    if (button.type === 'url' || button.type === 'link') {
      return {
        name: 'cta_url',
        buttonParamsJson: JSON.stringify({
          display_text: button.text,
          url: button.url
        })
      }
    }

    throw new Error(`Tipo de botão inválido: ${button.type}`)
  })

  const interactiveMessage = proto.Message.InteractiveMessage.create({
    contextInfo: {
      mentionedJid: mentions
    },
    header: proto.Message.InteractiveMessage.Header.create({
      ...mediaContent,
      hasMediaAttachment: type !== 'text',
      title
    }),
    body: proto.Message.InteractiveMessage.Body.create({
      text
    }),
    footer: proto.Message.InteractiveMessage.Footer.create({
      text: footer
    }),
    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
      buttons: nativeButtons,
      messageParamsJson: ''
    })
  })

  const message = generateWAMessageFromContent(
    jid,
    {
      viewOnceMessage: {
        message: { interactiveMessage }
      }
    },
    { quoted: quotedMsg || undefined }
  )

  await sock.relayMessage(jid, message.message, { messageId: message.key.id })
  return message
}
```

#### Exemplos de chamada da `buttonInteractive`

**Somente texto (com `reply`, `copy` e `url`):**

```js
await buttonInteractive(jid, sock, {
  type: 'text',
  title: 'Menu Interativo',
  text: 'Escolha uma das opções abaixo:',
  footer: 'OpenWarpStack • new-baileys',
  buttons: [
    { type: 'reply', text: '🌐 Menu Principal', id: '/menu' },
    { type: 'copy', text: '📋 Copiar Código', copy: 'ABC123' },
    { type: 'url', text: '🔗 Abrir GitHub', url: '[https://github.com/OpenWarpStack/new-baileys](https://github.com/OpenWarpStack/new-baileys)' }
  ]
}, quotedMsg)
```

**Com imagem (URL, caminho local ou Buffer):**

```js
await buttonInteractive(jid, sock, {
  type: 'image',
  media: './media/banner.jpg',
  title: 'Catálogo',
  text: 'Selecione o que deseja fazer:',
  footer: 'OpenWarpStack • new-baileys',
  buttons: [
    { type: 'reply', text: '🎵 Baixar Áudio', id: '/ytmp3' },
    { type: 'reply', text: '🎥 Baixar Vídeo', id: '/ytmp4' }
  ]
}, quotedMsg)
```

**Com GIF (`.mp4` com `gifPlayback`) e menção:**

```js
await buttonInteractive(jid, sock, {
  type: 'gif',
  media: './media/menu.mp4',
  text: `Olá @${sender.split('@')[0]}, selecione um menu abaixo!`,
  footer: 'OpenWarpStack • new-baileys',
  mentions: [sender],
  buttons: [
    { type: 'reply', text: '🌐 Menu Principal', id: '/menuprincipal' },
    { type: 'reply', text: '🛡️ Menu Adm', id: '/menuadm' }
  ]
}, quotedMsg)
```

#### Lendo a resposta quando o usuário clica no botão

No seu listener de mensagens (`messages.upsert`), extraia o `id` retornado pelo clique assim:

```js
const selectedId =
  msg.message?.buttonsResponseMessage?.selectedButtonId ||
  msg.message?.templateButtonReplyMessage?.selectedId ||
  msg.message?.listResponseMessage?.singleSelectReply?.selectedRowId ||
  JSON.parse(msg.message?.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson || '{}')?.id ||
  ''
```

---

### Botões legados

```js
const buttons = [
  {
    buttonId: 'id1',
    buttonText: { displayText: 'Botão 1' },
    type: 1
  },
  {
    buttonId: 'id2',
    buttonText: { displayText: 'Botão 2' },
    type: 1
  }
]

await sock.sendMessage(jid, {
  text: 'Oi, essa mensagem tem botões',
  footer: 'OpenWarpStack • new-baileys',
  buttons,
  viewOnce: true
})
```

### Lista legada

```js
await sock.sendMessage(jid, {
  text: 'Veja as opções disponíveis:',
  footer: 'OpenWarpStack • new-baileys',
  title: 'Menu principal',
  buttonText: 'Abrir lista',
  sections: [
    {
      title: 'Categoria 1',
      rows: [
        {
          title: 'Opção A',
          description: 'Descrição da opção A',
          rowId: 'opcao_a'
        },
        {
          title: 'Opção B',
          description: 'Descrição da opção B',
          rowId: 'opcao_b'
        }
      ]
    }
  ],
  viewOnce: true
})
```

> **Observação:** Listas e alguns formatos `single_select` podem apresentar instabilidade no WhatsApp Web, iOS ou grupos. Para maior compatibilidade, prefira `quick_reply`, `cta_copy`, `cta_url` ou menus por texto.

---

### Helpers LID/JID

```js
const lid = await sock.getLIDForPN('5511999999999@s.whatsapp.net')
const pn = await sock.getPNForLID('1234567890@lid')

const mappings = await sock.getLIDsForPNs([
  '5511999999999@s.whatsapp.net',
  '5511888888888@s.whatsapp.net'
])

console.log({ lid, pn, mappings })
```

### `onWhatsApp` com LID

```js
const results = await sock.onWhatsApp(
  '5511999999999@s.whatsapp.net',
  '1234567890@lid'
)

console.log(results)
// [
//   { jid: '5511999999999@s.whatsapp.net', lid: '...', exists: true },
//   { jid: '...', lid: '1234567890@lid', exists: true }
// ]
```

---

## Observações

- Este projeto não é afiliado, autorizado ou endossado pelo WhatsApp ou pela WhiskeySockets.
- Recomenda-se travar a versão no `package.json` do seu bot para evitar quebras inesperadas em atualizações futuras.
- O uso de automações no WhatsApp é de total responsabilidade do usuário.

## Créditos

- **Base original:** [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys) (Rajeh Taher/WhiskeySockets)
- **Fork e manutenção:** [OpenWarpStack](https://github.com/OpenWarpStack) (Laércio Cerqueira)

## Histórico e Licença

- Veja todas as mudanças em [CHANGELOG.md](CHANGELOG.md).
- Distribuído sob a licença **MIT**. Consulte [LICENSE](LICENSE) para mais detalhes.
