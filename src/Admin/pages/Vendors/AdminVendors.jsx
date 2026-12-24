import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import api from "../../../services/Api";
import "./AdminVendors.css";

const vendorDisplayName = (vendor) =>
  vendor.businessName ||
  [vendor.firstName, vendor.lastName].filter(Boolean).join(" ") ||
  "Vendor name unavailable";

const AdminVendors = () => {
  const { vendorId } = useParams();
  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadVendors = async () => {
      try {
        const response = await api.get("/getVendor");
        if (active) {
          setVendors(
            Array.isArray(response.data.data) ? response.data.data : [],
          );
          setTotal(Number(response.data.total) || 0);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load vendors. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadVendors();
    return () => {
      active = false;
    };
  }, []);

  const selectedVendor = vendorId
    ? vendors.find((vendor) => String(vendor._id) === vendorId)
    : null;

  const filteredVendors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return vendors;

    return vendors.filter((vendor) =>
      [vendorDisplayName(vendor), vendor.email, vendor.phoneNo]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [query, vendors]);

  if (vendorId) {
    return (
      <section className="vendor-directory">
        <Link className="vendor-directory__back" to="/admin/vendors">
          <ArrowLeft size={16} /> Back to Vendors
        </Link>
        <header className="vendor-directory__heading">
          <h1>Vendor Details</h1>
          <p>Registered information for this vendor.</p>
        </header>
        {loading ? (
          <p className="vendor-directory__state" role="status">
            Loading vendor…
          </p>
        ) : error ? (
          <p
            className="vendor-directory__state vendor-directory__state--error"
            role="alert"
          >
            {error}
          </p>
        ) : selectedVendor ? (
          <dl className="vendor-directory__details">
            <div>
              <dt>Vendor</dt>
              <dd>{vendorDisplayName(selectedVendor)}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{selectedVendor.email || "N/A"}</dd>
            </div>
            <div>
              <dt>Phone Number</dt>
              <dd>{selectedVendor.phoneNo || "N/A"}</dd>
            </div>
            <div>
              <dt>Total Stores</dt>
              <dd>N/A</dd>
            </div>
            {selectedVendor.businessAddress && (
              <div>
                <dt>Business Address</dt>
                <dd>{selectedVendor.businessAddress}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="vendor-directory__state">Vendor not found.</p>
        )}
      </section>
    );
  }

  return (
    <section className="vendor-directory">
      <header className="vendor-directory__heading">
        <h1>Vendor Directory</h1>
        <p>Manage and inspect marketplace vendors.</p>
      </header>

      <div className="vendor-directory__toolbar">
        <label className="vendor-directory__search">
          <Search size={18} aria-hidden="true" />
          <span className="vendor-directory__sr-only">Search vendors</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search vendors by name, email, or phone"
          />
        </label>
        <div
          className="vendor-directory__filter"
          aria-label={`${total} total vendors`}
        >
          <span>All Vendors</span>
          <span className="vendor-directory__count">{total}</span>
        </div>
      </div>

      {loading ? (
        <p className="vendor-directory__state" role="status">
          Loading vendors…
        </p>
      ) : error ? (
        <p
          className="vendor-directory__state vendor-directory__state--error"
          role="alert"
        >
          {error}
        </p>
      ) : vendors.length === 0 ? (
        <p className="vendor-directory__state">
          No vendors are registered yet.
        </p>
      ) : filteredVendors.length === 0 ? (
        <p className="vendor-directory__state">No vendors match your search.</p>
      ) : (
        <div className="vendor-directory__table-wrap">
          <table className="vendor-directory__table">
            <thead>
              <tr>
                <th scope="col">Vendor</th>
                <th scope="col">Email</th>
                <th scope="col">Phone Number</th>
                <th scope="col">Total Stores</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map((vendor) => (
                <tr key={vendor._id}>
                  <td>
                    <span className="vendor-directory__name">
                      {vendorDisplayName(vendor)}
                    </span>
                    {vendor.businessAddress && (
                      <span className="vendor-directory__secondary">
                        {vendor.businessAddress}
                      </span>
                    )}
                  </td>
                  <td>{vendor.email || "N/A"}</td>
                  <td>{vendor.phoneNo || "N/A"}</td>
                  <td>N/A</td>
                  <td>
                    <Link
                      className="vendor-directory__view"
                      to={`/admin/vendors/${vendor._id}`}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AdminVendors;
