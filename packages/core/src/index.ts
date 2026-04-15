/**
 * Shared logic for the Flow workspace.
 */
export const log = (message: string) => {
  console.log(`[Flow Core] ${message}`);
};

export const getVersion = () => {
  return "1.0.0";
};
