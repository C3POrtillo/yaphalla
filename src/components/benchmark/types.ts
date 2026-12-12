export const BenchmarkSuffixes = ['s', 'K', 'M', 'B', 'T', '万', '亿', '億'] as const;
export type BenchmarkSuffixes = (typeof BenchmarkSuffixes)[number];
