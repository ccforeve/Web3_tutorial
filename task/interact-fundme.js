const { task } = require("hardhat/config")

task("interact-fundme", "interact with fundMe contract")
    .addParam("addr", "fundme contract address")
    .setAction(async(taskArgs, hre) => {
        const fundMeFactory = await ethers.getContractFactory("FundMe")
        // 这里的addr取的是入参
        const fundMe = fundMeFactory.attach(taskArgs.addr)
        // init 2 accounts
        const [firstAccount, secondAccount] = await ethers.getSigners()
        // fund contract with first account
        const fundTx = await fundMe.fund({value: ethers.parseEther("0.001")})
        await fundTx.wait()
        // check balance of contract
        const balanceOfContract = await ethers.provider.getBalance(fundMe.target)
        console.log(`balance of the contract is ${balanceOfContract}`)
        // fund contract with second account
        const fundTxWithSecond = await fundMe.connect(secondAccount).fund({value: ethers.parseEther("0.001")})
        await fundTxWithSecond.wait()
        // check balance of contract
        const balanceOfContractAfterSecond = await ethers.provider.getBalance(fundMe.target)
        console.log(`balance of the contract is ${balanceOfContractAfterSecond}`)
        // check mapping addressToAmountFunded
        const firstFundAmount = await fundMe.addressToAmountFunded(firstAccount.address);
        console.log(`fist account fund is ${firstFundAmount}, addres is ${firstAccount.address}`)
        const secondFundAmount = await fundMe.addressToAmountFunded(secondAccount.address);
        console.log(`second account fund is ${secondFundAmount}, addres is ${secondAccount.address}`)
})