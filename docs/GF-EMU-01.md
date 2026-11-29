# GF-EMU-01 — Conhecimento de emulação e recompilação

Catálogo offline integrado a GameForgeRepoKnowledge.rank, learningPlan e learningReport. São dez referências de oito repositórios, com SHA do blob da fonte. O material é documentação/manifesto, não auditoria integral de código nem treinamento de pesos. O filtro de domínio protege os pedidos comuns de criação de jogos. Referências fixadas explicitamente continuam disponíveis.

## Escopo e exemplos
- **Núcleos modulares e compatibilidade por plataforma** — https://github.com/jogoiarexx-blip/Neo-multi-emulador/blob/main/config/cores.json (blob 5de62151e2231fed8c4059f59eec2523483154f2)
- **NES: mappers, IRQ, áudio e estado** — https://github.com/jogoiarexx-blip/Neo-nes/blob/main/README.md (blob 6ec03c96742dd24da9f59ee818fae3080a063b36)
- **GBA: ARM/THUMB, pipeline, interrupções e vídeo** — https://github.com/jogoiarexx-blip/Neo-multi-emulador/blob/main/README.md (blob f6cc8aefe70ec5ef2dcedbdc6fd46dcb2dd6bc9f)
- **SNES no navegador: runtime, ROM e persistência** — https://github.com/jogoiarexx-blip/Snes-Nova/blob/main/README.md (blob a7b13a566c019c6984480efdf9df1b6f723dfb85)
- **SNES: recompilação estática e cobertura de CFG** — https://github.com/jogoiarexx-blip/Forja65-Portar-jogo-snes/blob/main/VALIDACAO.md (blob 5a831430d5d0f08dbf05517761caad0e6720f1bf)
- **PS3: pipeline PPU/SPU e diagnóstico de boot** — https://github.com/jogoiarexx-blip/Twisted-Metal-ps3-recomp/blob/main/README.md (blob ef8719bde2556b2194682657f64fa9355dce66da)
- **PS3: RSX, shaders, cores e render targets** — https://github.com/jogoiarexx-blip/Infamous-Festival-blood-recomp/blob/main/README.md (blob c548f4c4f04497fa414d718ce770495fe3909488)
- **Recomp: medir CPU/GPU e sincronização sem mascarar bugs** — https://github.com/jogoiarexx-blip/Infamous-Festival-blood-recomp/blob/main/CODEX_DESEMPENHO_RECOMP.md (blob 4e671a792a1a15b75f0a5d240d02d326719dc883)
- **PS2: EE, IOP, VU, GS e compatibilidade de GPU** — https://github.com/jogoiarexx-blip/Recomp-vcs/blob/main/docs/PROGRESS.md (blob 66a399ed9c25057313fb99d7bc9b60ee7c3f2ee6)
- **Port híbrido: tradução e reconstrução não são equivalentes** — https://github.com/jogoiarexx-blip/Crash-Native-Windows./blob/main/README.md (blob 3488966c3ca91cc67747fd27ab07a191aba96422)

## Política de validação
Separar emulação, recompilação estática, decompilação e reconstrução. Não declarar gameplay a partir de boot, render ou VBlank. Comparar estado e imagem com referência; medir três execuções pareadas sem instrumentação; confirmar fallback de CPU/GPU e dados de save. Não importar ROM, BIOS, chaves, firmware, binários, assets ou código proprietário. O GameForge Pages é estático: não executa RPCS3, Ghidra, builds Windows ou testes de GPU local.

## Testes
`node --test tests/emulation-knowledge.test.js` e `npm test`. A execução independente do emulador/port está fora do escopo.