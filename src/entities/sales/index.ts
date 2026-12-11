export type { Client, Lead, Offer, OfferLine, Contract, EstimateLine } from "./model/types";
export {
  clientQueries,
  leadQueries,
  offerQueries,
  offerLineQueries,
  contractQueries,
  estimateLineQueries,
  useOfferAction,
} from "./model/api";
export { useClientOptions, useLeadOptions, useOfferOptions } from "./model/lookups";
export * from "./model/labels";
export { ClientLink } from "./ui/ClientLink";
