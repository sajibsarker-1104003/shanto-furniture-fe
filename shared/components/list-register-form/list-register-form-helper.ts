export const listRegisterFormValidator = {
  title: (value: string) => (value.length > 0 ? null : 'Enter a title')
};
