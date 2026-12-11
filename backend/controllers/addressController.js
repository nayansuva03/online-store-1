import Address from "../models/addressModel.js";
import { asyncHandler as handle } from "../utils/asyncHandler.js";
import { ok, fail } from "../utils/apiResponse.js";
import { isString, getBody } from "../utils/authValidators.js";

const PHONE = /^[6-9]\d{9}$/;
const PINCODE = /^[1-9]\d{5}$/;
const TYPES = ["home", "work", "other"];
const MAX_ADDRESSES = 10;

const clean = (v, max) => (isString(v) ? v.trim().slice(0, max) : "");

// Validates the request body. Returns { error } or { data }.
const parseAddress = (body) => {
  const data = {
    fullName: clean(body.fullName, 100),
    phoneNo: clean(body.phoneNo, 10),
    line1: clean(body.line1, 200),
    line2: clean(body.line2, 200),
    landmark: clean(body.landmark, 100),
    city: clean(body.city, 80),
    state: clean(body.state, 80),
    pincode: clean(body.pincode, 6),
    type: TYPES.includes(body.type) ? body.type : "home",
  };

  if (!data.fullName || !data.line1 || !data.city || !data.state)
    return { error: "Name, address line 1, city and state are required." };
  if (!PHONE.test(data.phoneNo))
    return { error: "Enter a valid 10-digit mobile number." };
  if (!PINCODE.test(data.pincode))
    return { error: "Enter a valid 6-digit pincode." };

  return { data };
};

// default address first, then newest
const listFor = (userId) =>
  Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });

// A user has at most one default (partial unique index), so unset the old one first.
const makeDefault = async (userId, address) => {
  await Address.updateMany({ user: userId }, { isDefault: false });
  address.isDefault = true;
  await address.save();
};

export const get_addresses = handle(async (req, res) => {
  const addresses = await listFor(req.user.id);
  const defaultAddress = addresses.find((a) => a.isDefault) || null;
  return ok(res, "Addresses fetched.", { addresses, defaultAddress });
});

export const add_address = handle(async (req, res) => {
  const body = getBody(req);
  const { error, data } = parseAddress(body);
  if (error) return fail(res, 400, error);

  const count = await Address.countDocuments({ user: req.user.id });
  if (count >= MAX_ADDRESSES)
    return fail(res, 400, `You can save up to ${MAX_ADDRESSES} addresses.`);

  // the first address is always the default; later ones only if asked
  const wantsDefault = count === 0 || body.isDefault === true;

  const address = await Address.create({
    ...data,
    user: req.user.id,
    isDefault: false,
  });
  if (wantsDefault) await makeDefault(req.user.id, address);

  return ok(res, "Address added.", { address });
});

export const update_address = handle(async (req, res) => {
  const body = getBody(req);
  const { error, data } = parseAddress(body);
  if (error) return fail(res, 400, error);

  const address = await Address.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!address) return fail(res, 404, "Address not found.");

  Object.assign(address, data);
  await address.save();

  // can only promote to default here; the default is replaced by choosing another one
  if (body.isDefault === true && !address.isDefault)
    await makeDefault(req.user.id, address);

  return ok(res, "Address updated.", { address });
});

export const set_default_address = handle(async (req, res) => {
  const address = await Address.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!address) return fail(res, 404, "Address not found.");

  if (!address.isDefault) await makeDefault(req.user.id, address);

  return ok(res, "Default address updated.", { address });
});

export const delete_address = handle(async (req, res) => {
  const address = await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!address) return fail(res, 404, "Address not found.");

  // removed the default? promote the newest remaining one so a default always exists
  if (address.isDefault) {
    const next = await Address.findOne({ user: req.user.id }).sort({
      createdAt: -1,
    });
    if (next) await makeDefault(req.user.id, next);
  }

  return ok(res, "Address removed.");
});
