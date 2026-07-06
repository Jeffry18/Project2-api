export const validate = (schema) => {
  return (req, res, next) => {

    const result = schema.safeParse(req.body);

    if (!result.success) {

      return res.status(400).json({

        success: false,

        errors: result.error.issues.map(issue => ({
          field: issue.path.join("."),
          message: issue.message
        }))

      });

    }

    // overwrite req.body with sanitized data
    req.body = result.data;

    next();

  };
};