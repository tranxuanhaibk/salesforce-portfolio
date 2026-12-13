import { useState, useEffect, useCallback } from "react";
import { createDataSDK, gql } from "@salesforce/platform-sdk/data";

// 1. Query lấy danh sách Contact từ Salesforce
const GET_CONTACTS_QUERY = gql`
  query GetContacts($searchKey: String) {
    uiapi {
      query {
        Contact(
          where: { Name: { like: $searchKey } }
          orderBy: { CreatedDate: { order: DESC } }
          first: 20
        ) {
          edges {
            node {
              Id
              Name {
                value
              }
              Title {
                value
              }
              Email {
                value
              }
            }
          }
        }
      }
    }
  }
`;

// 2. Mutation tạo mới Contact trên Salesforce
const CREATE_CONTACT_MUTATION = gql`
  mutation CreateContact($firstName: String, $lastName: String!, $title: String, $email: String) {
    uiapi {
      ContactCreate(
        input: {
          Contact: {
            FirstName: $firstName
            LastName: $lastName
            Title: $title
            Email: $email
          }
        }
      ) {
        Record {
          Id
          Name {
            value
          }
        }
      }
    }
  }
`;

interface Contact {
  Id: string;
  Name: string;
  Title: string;
  Email: string;
}

interface ContactsQueryResponse {
  uiapi?: {
    query?: {
      Contact?: {
        edges?: Array<{
          node?: {
            Id?: string;
            Name?: { value: string | null };
            Title?: { value: string | null };
            Email?: { value: string | null };
          };
        }>;
      };
    };
  };
}

export default function Home() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // State cho form tạo nhanh Contact
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [title, setTitle] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Hàm load danh sách Contact
  const loadContacts = useCallback(async (keyword = "") => {
    setLoading(true);
    setError(null);

    try {
      const sdk = await createDataSDK();
      if (!sdk.graphql) {
        setError("GraphQL SDK chưa sẵn sàng trên môi trường này.");
        return;
      }

      const result = await sdk.graphql.query<ContactsQueryResponse>({
        query: GET_CONTACTS_QUERY,
        variables: {
          searchKey: `%${keyword}%`,
        },
        cacheControl: "no-cache",
      });

      if (result.errors?.length) {
        setError(result.errors[0].message);
        return;
      }

      const edges = result.data?.uiapi?.query?.Contact?.edges ?? [];
      const mapped: Contact[] = edges.map((edge) => ({
        Id: edge?.node?.Id ?? "",
        Name: edge?.node?.Name?.value ?? "Unnamed",
        Title: edge?.node?.Title?.value ?? "Chưa có chức danh",
        Email: edge?.node?.Email?.value ?? "Chưa có email",
      }));

      setContacts(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi kết nối Salesforce");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  // Hàm xử lý tạo Contact mới
  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastName.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const sdk = await createDataSDK();
      if (!sdk.graphql) return;

      const result = await sdk.graphql.mutate({
        mutation: CREATE_CONTACT_MUTATION,
        variables: {
          firstName: firstName.trim() || null,
          lastName: lastName.trim(),
          title: title.trim() || null,
          email: email.trim() || null,
        },
      });

      if (result.errors?.length) {
        setError(result.errors[0].message);
        return;
      }

      // Reset form & tải lại danh sách
      setFirstName("");
      setLastName("");
      setTitle("");
      setEmail("");
      await loadContacts(searchTerm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo Contact");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Salesforce Contacts
      </h1>

      {/* Hiển thị lỗi nếu có */}
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Form tạo nhanh Contact */}
      <form
        onSubmit={handleCreateContact}
        className="mb-8 p-5 bg-gray-50 border border-gray-200 rounded-xl space-y-4"
      >
        <h2 className="text-lg font-semibold text-gray-800">Thêm Contact mới</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-white"
          />
          <input
            type="text"
            placeholder="Last Name *"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-white"
          />
          <input
            type="text"
            placeholder="Title (VD: Salesforce Developer)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-white"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 border rounded-lg bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Đang lưu..." : "Tạo Contact"}
        </button>
      </form>

      {/* Thanh tìm kiếm */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Tìm theo tên Contact..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-3 py-2 border rounded-lg"
        />
        <button
          type="button"
          onClick={() => loadContacts(searchTerm)}
          className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900"
        >
          Tìm kiếm
        </button>
      </div>

      {/* Danh sách Contact */}
      {loading ? (
        <p className="text-gray-500">Đang tải dữ liệu từ Salesforce...</p>
      ) : contacts.length === 0 ? (
        <p className="text-gray-500">Không tìm thấy Contact nào.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {contacts.map((contact) => (
            <div
              key={contact.Id}
              className="p-4 border border-gray-200 rounded-xl shadow-sm bg-white"
            >
              <h3 className="text-lg font-semibold text-gray-900">
                {contact.Name}
              </h3>
              <p className="text-sm text-gray-600">{contact.Title}</p>
              <p className="text-sm text-blue-600 mt-1">{contact.Email}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}