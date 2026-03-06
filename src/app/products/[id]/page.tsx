import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import ProductDetailClient from './ProductDetailClient'

export const dynamic = 'force-dynamic'

async function getProduct(id: string) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll() {},
      },
    }
  )

  const { data: product } = await supabase
    .from('products')
    .select('*, categories(*), profiles(*, profiles(*))')
    .eq('id', id)
    .single()

  if (product) {
    await supabase
      .from('products')
      .update({ view_count: (product.view_count || 0) + 1 })
      .eq('id', id)
  }

  return product
}

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const id = params.id
  const product = await getProduct(id)

  if (!product) {
    redirect('/products')
  }

  return <ProductDetailClient product={product} />
}
