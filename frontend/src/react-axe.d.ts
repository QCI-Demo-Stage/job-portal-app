declare module 'react-axe' {
  export default function axe(
    React: typeof import('react'),
    ReactDOM: typeof import('react-dom'),
    delay?: number,
  ): void
}
