import { PRICE_PER_1K } from "./models";

export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function estimateCost(tokensIn: number, tokensOut: number) {
  const inputCost = (tokensIn / 1000) * PRICE_PER_1K.input;
  const outputCost = (tokensOut / 1000) * PRICE_PER_1K.output;
  return { inputCost, outputCost, total: inputCost + outputCost };
}
