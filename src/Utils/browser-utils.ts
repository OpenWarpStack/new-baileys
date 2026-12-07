import { platform } from 'os'
import { proto } from '../../WAProto/index.js'

const PLATFORM_MAP = {
	aix: 'AIX',
	darwin: 'Mac OS',
	win32: 'Windows',
	android: 'Android',
	freebsd: 'FreeBSD',
	openbsd: 'OpenBSD',
	sunos: 'Solaris',
	linux: undefined,
	haiku: undefined,
	cygwin: undefined,
	netbsd: undefined
}

interface EdgeRelease {
	Platform: string
	Architecture: string
	ProductVersion: string
}

interface EdgeProduct {
	Product: string
	Releases: EdgeRelease[]
}

const fetchEdgeVersions = async () => {
	const edgeRes = await fetch('https://edgeupdates.microsoft.com/api/products')
	if (!edgeRes.ok) {
		throw new Error(`Erro na Microsoft: ${edgeRes.status}`)
	}

	const edgeData = (await edgeRes.json()) as EdgeProduct[]

	const stable = edgeData.find(p => p.Product === 'Stable')
	const beta = edgeData.find(p => p.Product === 'Beta')
	const dev = edgeData.find(p => p.Product === 'Dev')
	const canary = edgeData.find(p => p.Product === 'Canary')

	const edgeWindows = stable?.Releases.find(r => r.Platform === 'Windows' && r.Architecture === 'x64')?.ProductVersion
	const edgeLinux = stable?.Releases.find(r => r.Platform === 'Linux' && r.Architecture === 'x64')?.ProductVersion
	const edgeMac = stable?.Releases.find(r => r.Platform === 'MacOS' && r.Architecture === 'universal')?.ProductVersion
	const edgeBeta = beta?.Releases.find(r => r.Platform === 'Windows' && r.Architecture === 'x64')?.ProductVersion
	const edgeDev = dev?.Releases.find(r => r.Platform === 'Windows' && r.Architecture === 'x64')?.ProductVersion
	const edgeCanary = canary?.Releases.find(r => r.Platform === 'Windows' && r.Architecture === 'x64')?.ProductVersion

	if (!edgeWindows) {
		throw new Error('Falha ao encontrar versão principal do Edge.')
	}

	return {
		edgeWindows,
		edgeLinux: edgeLinux || edgeWindows,
		edgeMac: edgeMac || edgeWindows,
		edgeBeta: edgeBeta || edgeWindows,
		edgeDev: edgeDev || edgeWindows,
		edgeCanary: edgeCanary || edgeWindows
	}
}

export const Browsers = {
	ubuntu: async (browser = 'Edge'): Promise<[string, string, string]> => {
		const { edgeLinux } = await fetchEdgeVersions()
		return ['Ubuntu', browser, edgeLinux]
	},
	macOS: async (browser = 'Edge'): Promise<[string, string, string]> => {
		const { edgeMac } = await fetchEdgeVersions()
		return ['Mac OS', browser, edgeMac]
	},
	baileys: async (browser = 'Edge'): Promise<[string, string, string]> => {
		const { edgeWindows } = await fetchEdgeVersions()
		return ['Baileys', browser, edgeWindows]
	},
	windows: async (browser = 'Edge'): Promise<[string, string, string]> => {
		const { edgeWindows, edgeBeta, edgeDev, edgeCanary } = await fetchEdgeVersions()
		const lower = browser.toLowerCase()

		let version = edgeWindows
		if (lower.includes('beta')) version = edgeBeta
		else if (lower.includes('dev')) version = edgeDev
		else if (lower.includes('canary')) version = edgeCanary

		return ['Windows', browser, version]
	},
	/** The appropriate browser based on your OS & Edge release */
	appropriate: async (browser = 'Edge'): Promise<[string, string, string]> => {
		const { edgeWindows, edgeLinux, edgeMac } = await fetchEdgeVersions()
		const os = platform()

		if (os === 'win32') return ['Windows', browser, edgeWindows]
		if (os === 'darwin') return ['Mac OS', browser, edgeMac]
		return [PLATFORM_MAP[os] || 'Ubuntu', browser, edgeLinux]
	}
}

export const getPlatformId = (browser: string) => {
	const platformType = proto.DeviceProps.PlatformType[browser.toUpperCase() as any]
	return platformType ? platformType.toString() : '1' //chrome
}
