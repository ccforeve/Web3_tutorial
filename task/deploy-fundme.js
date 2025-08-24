const { task } = require("hardhat/config")

task("deploy-fundme", "deploy and verify funeMe contract").setAction(async(taskArgs, hre) => {
    // 创建工厂
    const fundmeFactory = await ethers.getContractFactory("FundMe")
    console.log(`contract deploying`)
    // 部署合约
    const fundMe = await fundmeFactory.deploy(300);
    await fundMe.waitForDeployment()
    console.log(`contract has been deployed succeefully, contract address is ${fundMe.target}`);
    // 等待五个区块入链之后再verify
    const provider = hre.ethers.provider;
    const chainId = (await provider.getNetwork()).chainId.toString();
    // if (chainId == config.sepoliaId) {
    //     console.log("waiting 5 blockchain confimed")
    //     fundMe.deploymentTransaction().wait(5)
    //     verify(fundMe.target, [10])
    // }
})

async function verify(fundMeAddress, args) {
    await hre.run("verify:verify", {
        address: fundMeAddress,
        constructorArguments: args,
    });
}