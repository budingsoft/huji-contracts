import { expect } from "chai"
import { ethers } from "hardhat"

describe("HuJiOrigin", () => {
    it("deploys with correct name and symbol", async () => {
        const [owner] = await ethers.getSigners()
        const Factory = await ethers.getContractFactory("HuJiOrigin")
        const c = await Factory.deploy(owner.address)
        expect(await c.name()).to.equal("HuJi Origin Teapot")
        expect(await c.symbol()).to.equal("HUJI")
    })
})
