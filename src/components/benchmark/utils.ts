export const cycle = (values: readonly string[], current: string) => {
  const i = values.indexOf(current);
  if (i === values.length - 1) {
    return values[0];
  }

  return values[i + 1];
};
