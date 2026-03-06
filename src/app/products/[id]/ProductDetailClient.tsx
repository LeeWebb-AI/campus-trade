'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Heart, Share2, MessageCircle, Eye, MapPin, Clock, ArrowLeft, Check, User, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default function ProductDetailClient({ product }: { product: any }) {
  const [user, setUser] = useState<any>(null)
  const [isFavorited, setIsFavorited] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showContactForm, setShowContactForm] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const images = product.images || []
  const hasImages = images.length > 0

  const conditionLabels: Record<string, string> = {
    new: '全新',
    like_new: '几乎全新',
    good: '良好',
    fair: '一般',
    poor: '较差',
  }

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const { data } = await supabase
          .from('favorites')
          .select('*')
          .eq('user_id', user.id)
          .eq('product_id', product.id)
          .single()
        setIsFavorited(!!data)
      }
    }
    getUser()
  }, [product.id])

  const handleFavorite = async () => {
    if (!user) {
      router.push('/login')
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

  const handleContact = async () => {
    if (!user) {
      router.push('/login')
      return
    }

    if (user.id === product.seller_id) {
      alert('不能联系自己')
      return
    }

    if (!message.trim()) {
      setShowContactForm(true)
      return
    }

    const { data: conversation } = await supabase
      .from('conversations')
      .select('*')
      .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`)
      .or(`participant1_id.eq.${product.seller_id},participant2_id.eq.${product.seller_id}`)
      .eq('product_id', product.id)
      .single()

    let convId
    if (conversation) {
      convId = conversation.id
    } else {
      const { data: newConv } = await supabase
        .from('conversations')
        .insert({
          participant1_id: user.id,
          participant2_id: product.seller_id,
          product_id: product.id,
        })
        .select()
        .single()
      convId = newConv?.id
    }

    await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: product.seller_id,
      product_id: product.id,
      content: message,
    })

    router.push(`/messages?conversation=${convId}`)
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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-indigo-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回商品列表
        </Link>

        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
              {hasImages ? (
                <div className="relative aspect-square">
                  <img
                    src={images[currentImageIndex]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={() => setCurrentImageIndex((currentImageIndex - 1 + images.length) % images.length)}
                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        onClick={() => setCurrentImageIndex((currentImageIndex + 1) % images.length)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
                  <p className="text-gray-400">暂无图片</p>
                </div>
              )}
              {images.length > 1 && (
                <div className="p-4 flex gap-2 overflow-x-auto">
                  {images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentImageIndex(idx)}
                      className={`w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${
                        idx === currentImageIndex ? 'border-indigo-500' : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  {product.categories && (
                    <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-sm font-medium mb-2">
                      {product.categories.name}
                    </span>
                  )}
                  <h1 className="text-2xl font-bold text-gray-900">{product.title}</h1>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleFavorite}
                    className={`p-3 rounded-xl border transition-colors ${
                      isFavorited
                        ? 'bg-red-50 border-red-200 text-red-500'
                        : 'border-gray-200 text-gray-400 hover:border-gray-300'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
                  </button>
                  <button className="p-3 rounded-xl border border-gray-200 text-gray-400 hover:border-gray-300 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-bold text-indigo-600">¥{product.price}</span>
                {product.original_price && product.original_price > product.price && (
                  <span className="text-lg text-gray-400 line-through">
                    ¥{product.original_price}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {product.view_count || 0} 次浏览
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {timeAgo(product.created_at)}
                </div>
                {product.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {product.location}
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  {conditionLabels[product.condition] || product.condition}
                </div>
              </div>

              {showContactForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-4 p-4 bg-gray-50 rounded-xl"
                >
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="请输入想要咨询的内容..."
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    rows={3}
                  />
                </motion.div>
              )}

              <button
                onClick={handleContact}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                联系卖家
              </button>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <h2 className="font-semibold text-gray-900 mb-4">商品详情</h2>
              <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                {product.description || '暂无商品描述'}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100">
              <h2 className="font-semibold text-gray-900 mb-4">卖家信息</h2>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  {product.profiles?.avatar_url ? (
                    <img
                      src={product.profiles.avatar_url}
                      alt={product.profiles.username}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <User className="w-7 h-7 text-white" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{product.profiles?.full_name || '用户'}</p>
                  <p className="text-sm text-gray-500">@{product.profiles?.username}</p>
                  {product.profiles?.school && (
                    <p className="text-sm text-gray-400">{product.profiles.school}</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
