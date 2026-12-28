import { useSearchParams } from 'react-router'

const ROUND_PARAM = 'round'

export function useTiktokRoundId() {
  const [searchParams, setSearchParams] = useSearchParams()

  function setRoundId(roundId: string | null) {
    const nextParams = new URLSearchParams(searchParams)

    if (roundId) {
      nextParams.set(ROUND_PARAM, roundId)
    } else {
      nextParams.delete(ROUND_PARAM)
    }

    setSearchParams(nextParams)
  }

  return {
    state: { roundId: searchParams.get(ROUND_PARAM) },
    actions: { setRoundId },
  }
}
