'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Heart, Eye, MapPin, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useState } from 'react'

interface ProductCardProps {
  product: any
  showFavorite?: boolean
}

export default function ProductCard({ product, showFavorite = true }: ProductCardProps) {
  const [isFavorited, setIsFavorited] = useState(product.is_favorited || false)
  const supabase = createClient()

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.location.href = '/login'
      return
    }

    if (isFavorited) {
      await supabase
        .from('favorites')
        .delete()
        .match({ user_id: user.id, product_id: product.id })
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: user.id, product_id: product.id })
    }
    setIsFavorited(!isFavorited)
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

  const conditionLabels: Record<string, string> = {
    new: '全新',
    like_new: '几乎全新',
    good: '良好',
    fair: '一般',
    poor: '较差',
  }

  return (
    <Link href={`/products/${product.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group cursor-pointer"
      >
        <div className="relative aspect-square overflow-hidden">
          <img
            src={product.images?.[0] || '/placeholder.jpg'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product.original_price && product.original_price > product.price && (
            <div className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white text-xs font-medium rounded-lg">
              {Math.round((1 - product.price / product.original_price) * 100)}% OFF
            </div>
          )}
          {showFavorite && (
            <button
              onClick={handleFavorite}
              className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
              />
            </button>
          )}
          <div className="absolute bottom-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-sm text-white text-xs rounded-lg">
            {conditionLabels[product.condition] || product.condition}
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 truncate mb-1 group-hover:text-indigo-600 transition-colors">
            {product.title}
          </h3>
          <p className="text-2xl font-bold text-indigo-600 mb-2">
            ¥{product.price}
            {product.original_price && product.original_price > product.price && (
              <span className="text-sm text-gray-400 line-through ml-2">
                ¥{product.original_price}
              </span>
            )}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {product.view_count || 0}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(product.created_at)}
            </div>
            {product.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {product.location}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  )
}
