export default function StudentCard({ name, major, email, phone }) {
  return (
    <article className="student-card">
      <h2>{name}</h2>
      <p><strong>Ngành:</strong> {major}</p>
      <p><strong>Email:</strong> {email}</p>
      <p><strong>SĐT:</strong> {phone}</p>
    </article>
  )
}
