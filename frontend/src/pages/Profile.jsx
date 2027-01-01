import { Link, useLoaderData } from "react-router-dom";
export default function Profile() {
  const user = useLoaderData();
  return (
    <>
      <h1>Profile</h1>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <Link to="/settings">Change password</Link>
    </>
  );
}
