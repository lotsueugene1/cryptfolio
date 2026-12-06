import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { deleteHolding, getHoldings, saveHolding } from '../services/holdings.js'

const PortfolioContext = createContext(null)

export function usePortfolio() {
  return useContext(PortfolioContext)
}

function PortfolioProvider(props) {
  const { user } = useAuth()
  const [holdings, setHoldings] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    setHoldings([])
    setError('')

    if (!user) {
      setLoading(false)
      return () => {
        active = false
      }
    }

    setLoading(true)

    getHoldings()
      .then((savedHoldings) => {
        if (active) {
          setHoldings(savedHoldings)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [user])

  async function addHolding(coin, quantity) {
    const holding = await saveHolding(coin, quantity)
    setHoldings((currentHoldings) => [holding, ...currentHoldings])
  }

  async function removeHolding(holdingId) {
    await deleteHolding(holdingId)
    setHoldings((currentHoldings) =>
      currentHoldings.filter((holding) => holding.id !== holdingId)
    )
  }

  return (
    <PortfolioContext value={{ holdings, loading, error, addHolding, removeHolding }}>
      {props.children}
    </PortfolioContext>
  )
}

export default PortfolioProvider