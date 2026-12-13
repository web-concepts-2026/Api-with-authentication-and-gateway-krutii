import jwt from "jsonwebtoken";

export function signToken(payload, secret) {
  return jwt.sign(payload, secret);
}

export function verifyToken(token, secret, now) {
  try{
    return jwt.verify(token, secret, {clockTimestamp: now});
  } 
  catch{
    return null;
  }
}