declare module '*.svg' {
  import React = require('react');

  export const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  const src: string;

  export default src;
}
declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';

type Maybe<T> = T | null | undefined;
type Omit<T, K> = Pick<T, Exclude<keyof T, K>>;

interface IStringDict {
  [key: string]: string;
}

interface IBoolDict {
  [key: string]: Maybe<boolean>;
}

interface IObjectDict<T> {
  [key: string]: Maybe<T>;
}
