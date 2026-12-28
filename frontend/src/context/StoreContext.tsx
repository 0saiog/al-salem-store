import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import { MAX_SAMPLES, PRODUCT_BY_ID, findFinish, type Finish, type Product } from '../data/products'
import { STORAGE, readJson, writeJson } from '../lib/api'

export interface OrderLine {
  productId: string
  finishId: string
  quantity: number
}

export interface SampleLine {
  productId: string
  finishId: string
}

export interface DetailedOrderLine extends OrderLine {
  product: Product
  finish: Finish
  lineTotal: number
}

export type DrawerTab = 'order' | 'samples'

export interface ToastItem {
  id: number
  message: string
}

interface StoreValue {
  orderLines: OrderLine[]
  sampleLines: SampleLine[]
  orderDetails: DetailedOrderLine[]
  subtotal: number
  orderCount: number
  sampleCount: number
  sampleFull: boolean
  drawerOpen: boolean
  drawerTab: DrawerTab
  searchOpen: boolean
  toasts: ToastItem[]
  openDrawer: (tab?: DrawerTab) => void
  closeDrawer: () => void
  openSearch: () => void
  closeSearch: () => void
  addToOrder: (productId: string, finishId: string, quantity: number) => boolean
  setQuantity: (productId: string, finishId: string, quantity: number) => void
  removeFromOrder: (productId: string, finishId: string) => void
  clearOrder: () => void
  addSample: (productId: string, finishId: string) => 'added' | 'exists' | 'full' | 'missing'
  removeSample: (productId: string, finishId: string) => void
  clearSamples: () => void
  hasSample: (productId: string, finishId: string) => boolean
  toast: (message: string) => void
  dismissToast: (id: number) => void
}

const StoreContext = createContext<StoreValue | null>(null)

interface StoredShape {
  orderLines?: unknown
  sampleLines?: unknown
}

function loadInitial(): { orderLines: OrderLine[]; sampleLines: SampleLine[] } {
  const stored = readJson<StoredShape>(STORAGE.store, {})
  const orderLines: OrderLine[] = []
  if (Array.isArray(stored.orderLines)) {
    for (const raw of stored.orderLines) {
      const line = raw as Partial<OrderLine>
      if (typeof line.productId !== 'string' || typeof line.finishId !== 'string') continue
      const product = PRODUCT_BY_ID.get(line.productId)
      const finish = product ? findFinish(product, line.finishId) : undefined
      if (!product || !finish) continue
      if (orderLines.some((l) => l.productId === product.id && l.finishId === finish.id)) continue
      const quantity = Number.isFinite(Number(line.quantity))
        ? Math.min(99999, Math.max(product.minQty, Math.round(Number(line.quantity))))
        : product.minQty
      orderLines.push({ productId: product.id, finishId: finish.id, quantity })
    }
  }

  const sampleLines: SampleLine[] = []
  if (Array.isArray(stored.sampleLines)) {
    for (const raw of stored.sampleLines) {
      if (sampleLines.length >= MAX_SAMPLES) break
      const line = raw as Partial<SampleLine>
      if (typeof line.productId !== 'string' || typeof line.finishId !== 'string') continue
      const product = PRODUCT_BY_ID.get(line.productId)
      const finish = product ? findFinish(product, line.finishId) : undefined
      if (!product || !finish) continue
      if (sampleLines.some((l) => l.productId === product.id && l.finishId === finish.id)) continue
      sampleLines.push({ productId: product.id, finishId: finish.id })
    }
  }

  return { orderLines, sampleLines }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadInitial, [])
  const [orderLines, setOrderLines] = useState<OrderLine[]>(initial.orderLines)
  const [sampleLines, setSampleLines] = useState<SampleLine[]>(initial.sampleLines)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('order')
  const [searchOpen, setSearchOpen] = useState(false)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const toastId = useRef(0)
  const timers = useRef<number[]>([])
  const location = useLocation()

  useEffect(() => {
    writeJson(STORAGE.store, { orderLines, sampleLines })
  }, [orderLines, sampleLines])

  // Close transient overlays whenever the route changes.
  useEffect(() => {
    setDrawerOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    return () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    }
  }, [])

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (message: string) => {
      toastId.current += 1
      const id = toastId.current
      setToasts((current) => [...current.slice(-2), { id, message }])
      const timer = window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id))
      }, 3600)
      timers.current.push(timer)
    },
    [],
  )

  const openDrawer = useCallback((tab: DrawerTab = 'order') => {
    setDrawerTab(tab)
    setDrawerOpen(true)
    setSearchOpen(false)
  }, [])

  const closeDrawer = useCallback(() => setDrawerOpen(false), [])
  const openSearch = useCallback(() => {
    setSearchOpen(true)
    setDrawerOpen(false)
  }, [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  const addToOrder = useCallback((productId: string, finishId: string, quantity: number): boolean => {
    const product = PRODUCT_BY_ID.get(productId)
    const finish = product ? findFinish(product, finishId) : undefined
    if (!product || !finish) return false
    const safeQty = Math.min(99999, Math.max(product.minQty, Math.round(quantity) || product.minQty))
    setOrderLines((current) => {
      const existing = current.find((line) => line.productId === productId && line.finishId === finishId)
      if (existing) {
        return current.map((line) =>
          line.productId === productId && line.finishId === finishId
            ? { ...line, quantity: Math.min(99999, line.quantity + safeQty) }
            : line,
        )
      }
      return [...current, { productId, finishId, quantity: safeQty }]
    })
    return true
  }, [])

  const setQuantity = useCallback((productId: string, finishId: string, quantity: number) => {
    const product = PRODUCT_BY_ID.get(productId)
    if (!product) return
    const safeQty = Math.min(99999, Math.max(product.minQty, Math.round(quantity) || product.minQty))
    setOrderLines((current) =>
      current.map((line) =>
        line.productId === productId && line.finishId === finishId ? { ...line, quantity: safeQty } : line,
      ),
    )
  }, [])

  const removeFromOrder = useCallback((productId: string, finishId: string) => {
    setOrderLines((current) => current.filter((line) => !(line.productId === productId && line.finishId === finishId)))
  }, [])

  const clearOrder = useCallback(() => setOrderLines([]), [])

  const addSample = useCallback(
    (productId: string, finishId: string): 'added' | 'exists' | 'full' | 'missing' => {
      const product = PRODUCT_BY_ID.get(productId)
      const finish = product ? findFinish(product, finishId) : undefined
      if (!product || !finish) return 'missing'
      if (sampleLines.some((line) => line.productId === productId && line.finishId === finishId)) return 'exists'
      if (sampleLines.length >= MAX_SAMPLES) return 'full'
      setSampleLines((current) => [...current, { productId, finishId }])
      return 'added'
    },
    [sampleLines],
  )

  const removeSample = useCallback((productId: string, finishId: string) => {
    setSampleLines((current) => current.filter((line) => !(line.productId === productId && line.finishId === finishId)))
  }, [])

  const clearSamples = useCallback(() => setSampleLines([]), [])

  const hasSample = useCallback(
    (productId: string, finishId: string) =>
      sampleLines.some((line) => line.productId === productId && line.finishId === finishId),
    [sampleLines],
  )

  const orderDetails = useMemo<DetailedOrderLine[]>(() => {
    const details: DetailedOrderLine[] = []
    for (const line of orderLines) {
      const product = PRODUCT_BY_ID.get(line.productId)
      const finish = product ? findFinish(product, line.finishId) : undefined
      if (!product || !finish) continue
      details.push({ ...line, product, finish, lineTotal: product.price * line.quantity })
    }
    return details
  }, [orderLines])

  const subtotal = useMemo(() => orderDetails.reduce((sum, line) => sum + line.lineTotal, 0), [orderDetails])

  const value: StoreValue = {
    orderLines,
    sampleLines,
    orderDetails,
    subtotal,
    orderCount: orderLines.length,
    sampleCount: sampleLines.length,
    sampleFull: sampleLines.length >= MAX_SAMPLES,
    drawerOpen,
    drawerTab,
    searchOpen,
    toasts,
    openDrawer,
    closeDrawer,
    openSearch,
    closeSearch,
    addToOrder,
    setQuantity,
    removeFromOrder,
    clearOrder,
    addSample,
    removeSample,
    clearSamples,
    hasSample,
    toast,
    dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}
