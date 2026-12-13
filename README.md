# zurket-dev

Portfólio de Gustavo Zuckert com o quarto em 3D (React Three Fiber) no hero.

## Rodar

```bash
nvm use        # Node 24 (.nvmrc)
npm install
npm run dev    # http://localhost:3000
```

## Onde fica o quê

- `src/app/page.tsx` — página (navbar, hero, experiências, tecnologias, redes, rodapé) e tema claro/escuro.
- `src/components/sections/` — seções do portfólio; o hero usa `room/RoomCard.tsx` no lado direito.
- `src/components/scene/` — o quarto 3D (móveis, bichos, luzes, porta e janela). Clicar no MacBook, no monitor
  ou no quadro rola até About, Work e Contact.
- `src/components/room/` — moldura do quarto, interruptor geral das luzes e a dica de uso.
- `src/mocks/` — experiências, tecnologias e redes sociais exibidas na página.
- `src/app/api/spotify/recent/` — "tocando agora" do Spotify (cache de 60 s).
