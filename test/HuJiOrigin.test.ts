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

    it("verified craftsman can mint a teapot", async () => {
        const [owner, craftsman] = await ethers.getSigners()
        const Factory = await ethers.getContractFactory("HuJiOrigin")
        const c = await Factory.deploy(owner.address)
        await c.connect(owner).verifyCraftsman(craftsman.address, "ipfs://profile")

        const featureHash = ethers.keccak256(ethers.toUtf8Bytes("features-1"))
        const photoHash   = ethers.keccak256(ethers.toUtf8Bytes("photo-1"))
        await expect(
            c.connect(craftsman).mintTeapot(featureHash, photoHash, 7, "紫泥", 1180)
        ).to.emit(c, "TeapotMinted")

        const rec = await c.teapots(0)
        expect(rec.featureHash).to.equal(featureHash)
        expect(rec.craftsman).to.equal(craftsman.address)
        expect(rec.batchNumber).to.equal(7)
        expect(rec.clayType).to.equal("紫泥")
        expect(await c.ownerOf(0)).to.equal(craftsman.address)
    })

    it("unverified address cannot mint", async () => {
        const [owner, pretender] = await ethers.getSigners()
        const Factory = await ethers.getContractFactory("HuJiOrigin")
        const c = await Factory.deploy(owner.address)
        await expect(
            c.connect(pretender).mintTeapot(ethers.ZeroHash, ethers.ZeroHash, 1, "x", 1000)
        ).to.be.revertedWith("not a verified craftsman")
    })

    it("verified craftsman can batch mint 3 teapots", async () => {
        const [owner, craftsman] = await ethers.getSigners()
        const Factory = await ethers.getContractFactory("HuJiOrigin")
        const c = await Factory.deploy(owner.address)
        await c.connect(owner).verifyCraftsman(craftsman.address, "ipfs://profile")

        const inputs = [1, 2, 3].map(i => ({
            featureHash: ethers.keccak256(ethers.toUtf8Bytes(`features-${i}`)),
            photoHash:   ethers.keccak256(ethers.toUtf8Bytes(`photo-${i}`)),
            batchNumber: i,
            clayType: "紫泥",
            firingTemp: 1180 + i,
        }))
        const tx = await c.connect(craftsman).batchMint(inputs)
        const receipt = await tx.wait()
        expect(receipt).to.not.be.null
        expect(await c.ownerOf(0)).to.equal(craftsman.address)
        expect(await c.ownerOf(1)).to.equal(craftsman.address)
        expect(await c.ownerOf(2)).to.equal(craftsman.address)
        expect((await c.teapots(2)).firingTemp).to.equal(1183)
    })
})
