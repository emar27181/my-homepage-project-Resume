/** Shared entry point for the real launcher. Never duplicate the app ordering here. */
export const worksLauncher = {
  url: 'https://develop--sandbox-hub.netlify.app/sandbox/web-os/',
  copy: {
    ja: {
      title: 'Interactive Works',
      description: 'ホーム画面から制作物を操作できます。',
      open: '別タブで開く',
      fallback: '埋め込みが表示されない場合は、別タブで開いてください。',
      nested: 'ランチャー内では再帰的な埋め込みを省略しています。',
      list: '制作物一覧'
    },
    en: {
      title: 'Interactive Works',
      description: 'Explore my projects from the interactive home screen.',
      open: 'Open in a new tab',
      fallback: 'If the embedded launcher does not display, open it in a new tab.',
      nested: 'The embedded launcher is omitted inside another frame.',
      list: 'All projects'
    }
  }
} as const
