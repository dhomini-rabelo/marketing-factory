import { seedOldXSample } from './x-demo/old-sample'
import { SeededXRound, seedCompleteXRound, seedPartialXRound, seedPilotXRound } from './x-demo/rounds'

const SCENARIOS: Record<string, (apiUrl: string) => Promise<SeededXRound>> = {
  completa: (apiUrl) => seedCompleteXRound(apiUrl, new Date()),
  piloto: (apiUrl) => seedPilotXRound(apiUrl, new Date()),
  parcial: (apiUrl) => seedPartialXRound(apiUrl, new Date()),
  'amostra-antiga': seedOldXSample,
}

async function main() {
  const apiUrl = process.env.API_URL
  const scenario = process.argv[2] ?? ''

  if (!apiUrl) {
    throw new Error('Defina API_URL com o endereço da API que vai receber os exemplos. Nada foi gravado.')
  }
  if (!Object.hasOwn(SCENARIOS, scenario)) {
    throw new Error(`Cenário desconhecido: "${scenario}". Use um destes: ${Object.keys(SCENARIOS).join(', ')}. Nada foi gravado.`)
  }

  const { projectId, roundId } = await SCENARIOS[scenario](apiUrl)

  console.log(`Cenário ${scenario} gravado em ${apiUrl}`)
  console.log(`Projeto: ${projectId}`)
  console.log(`Rodada: ${roundId}`)
}

main().catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
