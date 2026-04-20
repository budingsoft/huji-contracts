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

    it("owner can verify a craftsman", async () => {
        const [owner, craftsman] = await ethers.getSigners()
        const Factory = await ethers.getContractFactory("HuJiOrigin")
        const c = await Factory.deploy(owner.address)
        await expect(c.connect(owner).verifyCraftsman(craftsman.address, "ipfs://profile-uri"))
            .to.emit(c, "CraftsmanVerified")
            .withArgs(craftsman.address, "ipfs://profile-uri")
        expect(await c.verifiedCraftsman(craftsman.address)).to.equal(true)
        expect(await c.craftsmanProfile(craftsman.address)).to.equal("ipfs://profile-uri")
    })

    it("non-owner cannot verify a craftsman", async () => {
        const [owner, other, craftsman] = await ethers.getSigners()
        const Factory = await ethers.getContractFactory("HuJiOrigin")
        const c = await Factory.deploy(owner.address)
        await expect(c.connect(other).verifyCraftsman(craftsman.address, "ipfs://x"))
            .to.be.revertedWithCustomError(c, "OwnableUnauthorizedAccount")
    })
})
