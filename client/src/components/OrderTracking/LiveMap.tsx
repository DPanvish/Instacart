import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { MapPinIcon } from "lucide-react";
import { iconsForLeafpad } from "../../assets/assets";
import type { Order } from "../../types";
import L from "leaflet";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";

// Component to re-center map when location changes
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function LiveMap({
  order,
  liveLocation,
}: {
  order: Order;
  liveLocation: { lat: number; lng: number } | null;
}) {
  // Custom delivery truck icon
  const truckIcon = new L.Icon({
    iconUrl: iconsForLeafpad.truck,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });

  // Destination pin icon
  const destinationIcon = new L.Icon({
    iconUrl: iconsForLeafpad.destination,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  return (
    <>
      {order.status !== "Delivered" && order.status !== "Cancelled" && (
        <div className="tracking-map-wrap" style={{ height: 280 }}>
          {liveLocation && liveLocation.lat !== 0 ? (
            <MapContainer
              center={[liveLocation.lat, liveLocation.lng]}
              zoom={15}
              style={{ height: "100%", width: "100%" }}
              zoomControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker
                position={[liveLocation.lat, liveLocation.lng]}
                icon={truckIcon}
              >
                <Popup>Delivery Partner</Popup>
              </Marker>
              {order.shippingAddress.lat && order.shippingAddress.lng && (
                <Marker
                  position={[
                    order.shippingAddress.lat,
                    order.shippingAddress.lng,
                  ]}
                  icon={destinationIcon}
                >
                  <Popup>Delivery Address</Popup>
                </Marker>
              )}
              <MapUpdater center={[liveLocation.lat, liveLocation.lng]} />
            </MapContainer>
          ) : order.shippingAddress.lat && order.shippingAddress.lng ? (
            <MapContainer
              center={[
                order.shippingAddress.lat,
                order.shippingAddress.lng,
              ]}
              zoom={15}
              style={{ height: "100%", width: "100%" }}
              zoomControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker
                position={[
                  order.shippingAddress.lat,
                  order.shippingAddress.lng,
                ]}
                icon={destinationIcon}
              >
                <Popup>Delivery Address</Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="h-full bg-[#ebf7ee]/50 flex-center px-4">
              <div className="text-center">
                <div className="size-14 rounded-2xl bg-white border border-[#bbf0cd] text-[#108942] flex-center mx-auto mb-3 shadow-xs">
                  <MapPinIcon className="size-6" />
                </div>
                <p className="text-sm text-[#0f3822] font-semibold">
                  Waiting for delivery partner location...
                </p>
                <p className="text-xs text-[#6e7f75] mt-0.5">
                  Live tracking will appear once your order is on the way
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
