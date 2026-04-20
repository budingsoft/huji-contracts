import { HardhatUserConfig } from "hardhat/config"
import "@nomicfoundation/hardhat-toolbox"
import * as dotenv from "dotenv"
dotenv.config()

const config: HardhatUserConfig = {
    solidity: {
        version: "0.8.24",
        settings: { optimizer: { enabled: true, runs: 200 } },
    },
    networks: {
        ogTestnet: {
            url: process.env.OG_TESTNET_RPC || "",
            chainId: Number(process.env.OG_TESTNET_CHAIN_ID ?? 0),
            accounts: process.env.MASTER_WALLET_PRIVATE_KEY ? [process.env.MASTER_WALLET_PRIVATE_KEY] : [],
        },
    },
}
export default config
