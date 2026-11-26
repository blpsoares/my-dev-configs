#!/usr/bin/env bun
import inquirer from "inquirer";
import packages from "./src/packages";
import { adjustPackages, installPackages } from "./src/functions";

async function runSetup() {
	const { interactive } = await inquirer.prompt([
		{
			type: "confirm",
			name: "interactive",
			message: "Deseja instalar os pacotes interativamente?",
			default: true,
		},
	]);

	let selectedPackages: typeof packages = [];

	if (interactive) {
		const response = await inquirer.prompt([
			{
				type: "checkbox",
				name: "selectedPackages",
				message: "Select the packages you want to install:",
				choices: packages.map((pkg) => ({ name: pkg.name, value: pkg })),
			},
		]);
		selectedPackages = response.selectedPackages;
	} else {
		selectedPackages = packages;
	}

	const adjustedPackages = await adjustPackages(selectedPackages);

	await installPackages(adjustedPackages);
}

await runSetup();
