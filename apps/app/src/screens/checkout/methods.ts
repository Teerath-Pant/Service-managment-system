/** name@bank: 2+ characters, @, then the bank handle. */
export const isValidUpiId = (id: string) => /^[\w.-]{2,}@[a-z][a-z0-9]+$/i.test(id);
