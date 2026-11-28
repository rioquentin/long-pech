import { Module } from "@medusajs/framework/utils"

import WineModuleService from "./service"

export const WINE_MODULE = "wine"

export default Module(WINE_MODULE, { service: WineModuleService })
