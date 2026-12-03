declare module 'd3-array' {
  export function max<T>(iterable: Iterable<T>): T | undefined;
  export function max<T, U>(iterable: Iterable<T>, accessor: (datum: T, index: number, array: Iterable<T>) => U): U | undefined;
  export function min<T>(iterable: Iterable<T>): T | undefined;
  export function min<T, U>(iterable: Iterable<T>, accessor: (datum: T, index: number, array: Iterable<T>) => U): U | undefined;
  export interface Bin<Datum, Value> extends Array<Datum> {
    x0: Value | undefined;
    x1: Value | undefined;
  }
  export interface HistogramGeneratorNumber<Datum, Value> {
    (data: Iterable<Datum>): Array<Bin<Datum, Value>>;
    domain(domain: [Value, Value]): this;
    thresholds(count: number): this;
    value(valueAccessor: (d: Datum) => Value): this;
  }
  export function histogram(): HistogramGeneratorNumber<number, number>;
}

declare module 'd3-interpolate' {
  export function interpolateRgb(a: string, b: string): (t: number) => string;
}

declare module 'd3-scale' {
  export interface ScaleLinear<Range, Output> {
    (value: number): Output;
    domain(): number[];
    domain(domain: number[]): this;
    range(): Range[];
    range(range: Range[]): this;
  }
  export function scaleLinear<Range = number, Output = Range>(): ScaleLinear<Range, Output>;

  export interface ScaleBand<Domain extends { toString(): string }> {
    (x: Domain): number | undefined;
    domain(domain: Domain[]): this;
    range(range: [number, number]): this;
    padding(padding: number): this;
  }
  export function scaleBand<Domain extends { toString(): string } = string>(): ScaleBand<Domain>;
}

declare module 'd3-shape' {
  export interface Line<Datum> {
    (data: Datum[]): string | null;
    x(x: (d: Datum) => number): this;
    y(y: (d: Datum) => number): this;
    curve(curve: unknown): this;
  }
  export function line<Datum = [number, number]>(): Line<Datum>;
  export const curveLinearClosed: unknown;
}
