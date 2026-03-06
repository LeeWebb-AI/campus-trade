'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Package, Edit, Trash2, Eye, Clock } from 'lucide-react'
import Link from 'next/link'

export default function MyProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { data } = await supabase
      .from('products')
      .select('*, categories(*)')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })

    setProducts(data || [])
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个商品吗？')) return

    await supabase.from('products').delete().eq('id', id)
    setProducts(products.filter(p => p.id !== id))
  }

  const handleStatusChange = async (id: string, status: string) => {
    await supabase
      .from('products')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)

    setProducts(products.map(p => p.id === id ? { ...p, status } : p))
  }

  const statusLabels: Record<string, { label: string; color: string }> = {
    available: { label: '出售中', color: 'bg-green-100 text-green-700' },
    reserved: { label: '已预订', color: 'bg-yellow-100 text-yellow-700' },
    sold: { label: '已售出', color: 'bg-gray-100 text-gray-700' },
    removed: { label: '已下架', color: 'bg-red-100 text-red-700' },
  }

  const timeAgo = (date: string) => {
    const now = new Date()
    const past = new Date(date)
    const diff = Math.floor((now.getTime() - past.getTime()) / 1000)
    if (diff < 60) return '刚刚'
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
    if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`
    if (diff < 604800) return `${Math.floor(diff / 86400)}天前`
    return past.toLocaleDateString('zh-CN')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">我的发布</h1>
          <Link
            href="/products/new"
            className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            发布新商品
          </Link>
        </div>

        {products.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl border border-gray-100 p-12 text-center"
          >
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">还没有发布任何商品</p>
            <Link
              href="/products/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              发布商品
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4"
              >
                <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-300" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${product.id}`}
                        className="font-semibold text-gray-900 hover:text-indigo-600 truncate block"
                      >
                        {product.title}
                      </Link>
                      <p className="text-lg font-bold text-indigo-600">
                        ¥{product.price}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${statusLabels[product.status]?.color || 'bg-gray-100 text-gray-700'}`}>
                      {statusLabels[product.status]?.label || product.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {product.view_count || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {timeAgo(product.created_at)}
                    </span>
                    {product.categories && (
                      <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                        {product.categories.name}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    {product.status === 'available' && (
                      <button
                        onClick={() => handleStatusChange(product.id, 'reserved')}
                        className="px-3 py-1.5 text-sm bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors"
                      >
                        标记为预订
                      </button>
                    )}
                    {product.status === 'reserved' && (
                      <button
                        onClick={() => handleStatusChange(product.id, 'sold')}
                        className="px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        标记为已售
                      </button>
                    )}
                    {product.status === 'sold' && (
                      <button
                        onClick={() => handleStatusChange(product.id, 'available')}
                        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        重新上架
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="px-3 py-1.5 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      删除
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
