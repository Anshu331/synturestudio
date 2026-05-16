/** Public contact details shown on the site */
export const CONTACT_EMAIL = "rajnishpresents@gmail.com"

export const CONTACT_PHONE = "+91 70709 54557"

export const CONTACT_LOCATION_LABEL = "28°35′18.7″N, 77°18′27.3″E"

export const CONTACT_LOCATION_URL =
  "https://www.google.com/maps/place/28°35'18.7\"N+77°18'27.3\"E/@28.5885362,77.3075709,17z"

export function phoneTelHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`
}
