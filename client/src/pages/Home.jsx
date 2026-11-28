// Home page — what the system is, and how it works.
export default function Home({ user, go }) {
  return (
    <div>
      <div className="card hero">
        <h2>Give your old electronics a second life ♻️</h2>
        <p>
          Old phones, laptops, batteries and chargers should not go into the
          dustbin. List them here, and a collector will pick them up from
          your home for safe recycling.
        </p>
        {!user && (
          <button className="primary" onClick={() => go('auth')}>
            Login / Register to start
          </button>
        )}
      </div>

      <div className="steps">
        <div className="step">
          <b>1. Resident lists the item</b>
          Add your old phone, laptop, battery or charger with its quantity
          and condition.
        </div>
        <div className="step">
          <b>2. Pickup is scheduled</b>
          Choose a date and time. A collector claims the pickup.
        </div>
        <div className="step">
          <b>3. Item is collected &amp; recycled</b>
          The collector marks the pickup complete, and the admin tracks the
          total quantity collected.
        </div>
      </div>

      {user && (
        <div className="card">
          <h2>Welcome, {user.name}!</h2>
          <p>
            You are logged in as a <b>{user.role}</b>.
            {user.role === 'resident' && ' List an item or check your pickups from the menu above.'}
            {user.role === 'collector' && ' Open pickups are waiting on your Collector Dashboard.'}
            {user.role === 'admin' && ' See all pickups and totals on your Admin Dashboard.'}
          </p>
        </div>
      )}
    </div>
  );
}
