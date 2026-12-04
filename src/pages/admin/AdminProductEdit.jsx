import { useParams } from 'react-router-dom'
import AdminProductForm from './AdminProductForm'

function AdminProductEditPage() {
  const { id } = useParams()
  return <AdminProductForm mode="edit" productId={id} />
}

export default AdminProductEditPage
