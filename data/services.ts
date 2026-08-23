import { mockServices } from "@/data/mock-services"
import type { FrontendServices } from "@/data/contracts"

/**
 * Single frontend data boundary. Replace this registry with a Hermes-backed
 * implementation when the server contracts are verified.
 */
export const services: FrontendServices = mockServices

export type { FrontendServices } from "@/data/contracts"
