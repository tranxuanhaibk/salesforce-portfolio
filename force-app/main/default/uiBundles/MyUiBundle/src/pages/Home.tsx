import { useState, useEffect } from "react";
import { createDataSDK, gql } from "@salesforce/sdk-data";

const QUERY = gql`
  query SingleContact {
    uiapi {
      query {
        Contact {
          edges {
            node {
              Id
              Name {
                value
              }
              Title {
                value
              }
            }
          }
        }
      }
    }
  }
`;

interface SingleContactQueryResult {
  uiapi?: {
    query?: {
      Contact?: {
        edges?: Array<{
          node?: {
            Id?: string;
            Name?: { value: string | null };
            Title?: { value: string | null };
          };
        }>;
      };
    };
  };
}

interface Contact {
  Id: string;
  Name: string;
  Title: string;
}

export default function Home() {
  const [contacts, setContacts] = useState<Contact[] | null>([]);

  useEffect(() => {
    async function fetch() {
      const sdk = await createDataSDK();
      const result = await sdk.graphQL<SingleContactQueryResult>({
        query: QUERY,
      });

      if (result.errors?.length) {
        console.log("GraphQL errors:", result.errors);
        return;
      }

      const edges = result.data?.uiapi?.query?.Contact?.edges;
      if (!edges || edges.length === 0) {
        setContacts(null);
        return;
      }

      const records: Contact[] = edges.map((edge) => ({
        Id: edge?.node?.Id ?? "",
        Name: edge?.node?.Name?.value ?? "",
        Title: edge?.node?.Title?.value ?? "",
      }));

      setContacts(records);
    }

    fetch();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Contacts</h1>
        {contacts && contacts.length ? (
          contacts.map((contact) => (
            <div className="p-2 m-2 border-2" key={contact.Id}>
              <h2>{contact.Name}</h2>
              <p>{contact.Title}</p>
            </div>
          ))
        ) : (
          <p>No contacts</p>
        )}
      </div>
    </div>
  );
}