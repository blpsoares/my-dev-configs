import cliProgress from "cli-progress";
import inquirer from "inquirer";
import { $ } from "bun";
import packages from "./packages";

async function isInstalled(command: string) {
	try {
		await $`command -v ${command}`;
		return true;
	} catch {
		return false;
	}
}

export async function adjustPackages(selectedPackages: typeof packages) {
	let finalPackages = [...selectedPackages];

	const installingNode = selectedPackages.some((p) => p.name === "Node.js");
	const installingBun = selectedPackages.some((p) => p.name === "Bun");

	if (installingNode || installingBun) {
		const voltaInstalled = await isInstalled("volta");
		if (!voltaInstalled) {
			console.log("Volta não detectado. Será instalado antes.");
			const voltaPkg = packages.find((p) => p.name === "Volta");
			if (!voltaPkg) throw new Error("Pacote Volta não encontrado na lista.");
			finalPackages.unshift(voltaPkg);
		}
	}

	// Se Bun for selecionado, verificar se Node está instalado
	if (installingBun) {
		const nodeInstalled = await isInstalled("node");
		if (!nodeInstalled && !installingNode) {
			console.log("Node.js não detectado. Será instalado antes do Bun.");
			const nodePkg = packages.find((p) => p.name === "Node.js");
			if (!nodePkg) throw new Error("Pacote Node.js não encontrado na lista.");
			finalPackages.push(nodePkg);
		}
	}

	// Garantir que não haja duplicatas
	finalPackages = finalPackages.filter(
		(pkg, index, self) =>
			index === self.findIndex((p) => p?.name === pkg?.name),
	);

	return finalPackages;
}

export async function installPackages(selectedPackages: typeof packages) {
	const progressBar = new cliProgress.SingleBar({
		format:
			"{collectionName} | {bar} | {percentage}% | {duration_formatted} | {value}/{total}",
		barCompleteChar: "※",
		barIncompleteChar: "⁍",
	});

	progressBar.start(selectedPackages.length, 0);

	for (let i = 0; i < selectedPackages.length; i++) {
		const { name, command } = selectedPackages[i];
		console.log(`Instalando ${name}...`);
		try {
			const { exitCode, stderr } = await $`sh -c ${command}`;
			if (exitCode !== 0) {
				console.error(`Erro ao instalar ${name}:`, stderr);
				progressBar.stop();
				process.exit(exitCode);
			}
		} catch (error) {
			console.error(`Erro inesperado ao instalar ${name}:`, error);
			progressBar.stop();
			process.exit(1);
		}
		progressBar.update(i + 1);
	}

	progressBar.stop();
	console.log("Todos os pacotes selecionados foram instalados.");
}
