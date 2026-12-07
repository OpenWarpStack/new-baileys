# Changelog

Todas as alterações notáveis neste projeto serão documentadas neste ficheiro.

O formato baseia-se em [Keep a Changelog](https://keepachangelog.com/pt-PT/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-12-06

### Adicionado
- Busca dinâmica da versão mais recente do WhatsApp Web via WPPConnect em `fetchLatestWaWebVersion` / `fetchLatestBaileysVersion`.
- Suporte assíncrono para versões atualizadas do Microsoft Edge no utilitário `Browsers`.
- Helpers públicos no socket para gestão de identificadores: `getLIDForPN`, `getLIDsForPNs` e `getPNForLID`.
- Suporte em `onWhatsApp` para consultas por PN/JID e LID, retornando `jid`, `lid` e `exists`.
- Compatibilidade adicional para botões legados, `templateButtons`, listas e `interactiveButtons` / native flow.
- Injeção automática do nó `biz` em `relayMessage` para envio de mensagens interativas, botões e listas.

### Alterado
- Migração da identidade do pacote e repositório para a organização **OpenWarpStack** (`@openwarpstack/new-baileys`).
- Reinício do versionamento semântico independente na versão `1.0.0` (anteriormente baseado em `WhiskeySockets/Baileys` `7.0.0-rc.9`).
- Remoção de logs desnecessários e encerramentos forçados (`process.exit`) nos utilitários de versão e navegador.
- Unificação das notas de alteração em `CHANGELOG.md` e atualização da licença MIT.
