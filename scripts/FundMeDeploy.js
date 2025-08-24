const { ethers } = require("hardhat")
const config = require("./../config");

async function main() {
    // 创建工厂
    const fundmeFactory = await ethers.getContractFactory("FundMe")
    console.log(`contract deploying`)
    // 部署合约
    const fundMe = await fundmeFactory.deploy(10);
    await fundMe.waitForDeployment()
    console.log(`contract has been deployed succeefully, contract address is ${fundMe.target}`);
    // 等待五个区块入链之后再verify
    const provider = hre.ethers.provider;
    const chainId = (await provider.getNetwork()).chainId.toString();
    if (chainId == config.sepoliaId) {
        console.log("waiting 5 blockchain confimed")
        fundMe.deploymentTransaction().wait(5)
        verify(fundMe.target, [10])
    }

    // init 2 accounts
    const [firstAccount, secondAccount] = await ethers.getSigners()
    // fund contract with first account
    const fundTx = await fundMe.fund({value: ethers.parseEther("0.005")})
    await fundTx.wait()
    // check balance of contract
    const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
    console.log(`balance of the contract is ${balanceOfContract}`)
    // fund contract with second account
    const fundTxWithSecond = await fundMe.connect(secondAccount).fund({value: ethers.parseEther("0.005")})
    await fundTxWithSecond.wait()
    // check balance of contract
    const balanceOfContractAfterSecond = await ethers.provider.getBalance(fundMe.target)
    console.log(`balance of the contract is ${balanceOfContractAfterSecond}`)
    // check mapping addressToAmountFunded
    const firstFundAmount = fundMe.addressToAmountFunded(firstAccount.address);
    console.log(`fist account fund is ${firstFundAmount}, addres is ${firstAccount.address}`)
    const secondFundAmount = fundMe.addressToAmountFunded(secondAccount.address);
    console.log(`second account fund is ${secondFundAmount}, addres is ${secondAccount.address}`)
}

async function verify(fundMeAddress, args) {
    await hre.run("verify:verify", {
        address: fundMeAddress,
        constructorArguments: args,
    });
}

main().then().catch((error) => {
    console.error(error)
    process.exit(1)
})
